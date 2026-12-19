from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from datetime import datetime, timezone, timedelta
from threading import Lock, Thread, Event
import json, re, os, sys, tempfile
from openpyxl import Workbook, load_workbook
from openpyxl.styles import Font, PatternFill

root = Path(__file__).resolve().parent
os.chdir(root)
os.umask(0o077)
test = '--demo' in sys.argv
book = Path('/private/tmp/kuyavan-demo-orders.xlsx') if test else root/'private'/'Orders.xlsx'
book.parent.mkdir(exist_ok=True)
lock = Lock()
catalog = dict(re.findall(r"id: '([^']+)',\s+name: '([^']+)'", Path('script.js').read_text()))
def save(wb):
    temp = book.with_suffix('.tmp.xlsx')
    wb.save(temp)
    os.replace(temp, book)

def create():
    wb = Workbook()
    sheet = wb.active
    sheet.title = 'Bookings'
    sheet.append(['Booking ID','Received (IST)','Customer','Phone','Delivery city','Product','Finish','Custom text','Quantity','Notes','Status'])
    for cell,width in zip(sheet[1],[40,24,25,20,24,36,22,22,14,48,18]):
        cell.font = Font(color='FFFFFF',bold=True)
        cell.fill = PatternFill('solid',fgColor='382E2A')
        sheet.column_dimensions[cell.column_letter].width=width
    sheet.freeze_panes='B2'
    sheet.row_dimensions[1].height=25
    sheet.auto_filter.ref=sheet.dimensions
    save(wb)

def field(value,n=100,required=True):
    if not isinstance(value,str) or len(value)>n or (required and not value.strip()) or re.search(r'[\x00-\x08\x0b-\x1f]',value):
        raise ValueError()
    return value.strip()

def record(data, enquiry=False):
    ref=field(data['reference'],36)
    if not re.fullmatch('[a-f0-9]{32}',ref): raise ValueError()
    phone=field(data['phone'],20)
    if not re.fullmatch(r'\+?[0-9]{10,15}',phone): raise ValueError()
    stamp=datetime.now(timezone(timedelta(hours=5,minutes=30))).strftime('%Y-%m-%d %H:%M:%S')
    common=[ref,stamp,field(data['customer']),phone,field(data['city'])]
    if enquiry:
        products=data['products']
        if not isinstance(products,list) or not 1<=len(products)<=len(catalog): raise ValueError()
        items=data.get('selections', [{'id':key,'qty':1} for key in dict.fromkeys(products)])
        if not isinstance(items,list) or not all(isinstance(i,dict) for i in items): raise ValueError()
        if set(products)!={i['id'] for i in items}: raise ValueError()
    else:
        items=data['items']
    if not isinstance(items,list) or not 1<=len(items)<=100: raise ValueError()
    rows=[]
    for item in items:
        if enquiry:
            finish=field(item.get('color',''),50,False)
            if finish and (item['id']!='hex-planter' or finish not in ('Black','White','Brown')): raise ValueError()
            if type(item['qty'])!=int or not 1<=item['qty']<=9999: raise ValueError()
            rows.append(common+[catalog[item['id']],finish,None,item['qty'],field(data['notes'],500,False),'Enquiry'])
            continue
        qty=item['qty']
        if type(qty)!=int or not 1<=qty<=9999: raise ValueError()
        rows.append(common+[catalog[item['id']],field(item['color'],50),field(item['customText'],14,False),qty,field(data['notes'],500,False),'New'])
    with lock:
        wb=load_workbook(book)
        sheet=wb['Bookings']
        if not any(c.value==ref for c in sheet['A']):
            for row in rows:
                sheet.append(row)
                for c in sheet[sheet.max_row]:
                    if isinstance(c.value,str): c.data_type='s'
            sheet.auto_filter.ref=sheet.dimensions
            save(wb)
    return ref

drive_pending = Event()

def export_enquiries(folder):
    # Work from a consistent snapshot without blocking bookings during Drive I/O.
    with lock:
        wb = load_workbook(book)
    sheet = wb['Bookings']
    for other in list(wb):
        if other != sheet:
            wb.remove(other)
    sheet.title = 'Enquiries'
    sheet['A1'] = 'Enquiry ID'
    sheet['E1'] = 'City'
    rows = [row for row in sheet.iter_rows(min_row=2, values_only=True) if row[10] == 'Enquiry']
    sheet.delete_rows(2, sheet.max_row)
    for row in rows:
        sheet.append(row)
        for cell in sheet[sheet.max_row]:
            if isinstance(cell.value, str):
                cell.data_type = 's'
    sheet.auto_filter.ref = sheet.dimensions
    with tempfile.NamedTemporaryFile(dir=folder, suffix='.xlsx', delete=False) as tmp:
        path = Path(tmp.name)
    try:
        wb.save(path)
        os.replace(path, folder/'Kuyavan Enquiries.xlsx')
    finally:
        path.unlink(missing_ok=True)

def sync_drive():
    config = book.parent/'drive-folder'
    last = None
    while True:
        drive_pending.clear()
        try:
            if config.is_file():
                folder = Path(config.read_text())
                if not folder.is_absolute() or not folder.is_dir():
                    raise OSError('Drive folder unavailable')
                version = (folder, book.stat().st_mtime_ns)
                if version != last or not (folder/'Kuyavan Enquiries.xlsx').exists():
                    export_enquiries(folder)
                    last = version
        except Exception as error:
            print('Drive export pending, retrying in 30 seconds:', type(error).__name__, file=sys.stderr)
        drive_pending.wait(30)

class Store(SimpleHTTPRequestHandler):
    def send_head(self):
        path=Path(self.translate_path(self.path)).resolve()
        if path==root: self.path='/index.html'
        elif path not in [root/f for f in ('index.html','styles.css','script.js')] and not (path.parent==root/'media' and path.is_file()):
            return self.send_error(404)
        return super().send_head()

    def do_POST(self):
        if self.path not in ('/api/bookings','/api/enquiries') or self.headers.get_content_type()!='application/json':
            return self.send_error(400)
        try:
            size=int(self.headers.get('Content-Length',0))
            if not 0<size<=65536: raise ValueError()
            ref=record(json.loads(self.rfile.read(size)), self.path=='/api/enquiries')
        except (ValueError,TypeError,KeyError):
            return self.send_error(400)
        except Exception:
            return self.send_error(503)
        if self.path == '/api/enquiries': drive_pending.set()
        self.send_response(201)
        self.send_header('Content-Type','application/json')
        self.end_headers()
        self.wfile.write(json.dumps({'reference':ref}).encode())

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',8001 if test else 8000),Store)
    if not book.exists(): create()
    if not test: Thread(target=sync_drive, daemon=True).start()
    server.serve_forever()

"""Create a private Excel report from Wrangler D1 JSON output on stdin."""
import json
import sys
from pathlib import Path
from datetime import datetime, timedelta
from openpyxl import Workbook

def export(records, destination):
    wb = Workbook()
    sheet = wb.active
    sheet.title = 'Enquiries'
    sheet.append(['Enquiry ID','Received (IST)','Customer','Phone','City','Product','Finish','Quantity','Notes'])
    for record in records:
        stamp = datetime.fromisoformat(record['received_utc']) + timedelta(hours=5, minutes=30)
        for item in json.loads(record['selections']):
            sheet.append([record['reference'], stamp, record['customer'], record['phone'],
                          record['city'], item['name'], item['color'], item['qty'], record['notes']])
            for cell in sheet[sheet.max_row]:
                if isinstance(cell.value, str):
                    cell.data_type = 's'
    sheet.freeze_panes = 'A2'
    sheet.auto_filter.ref = sheet.dimensions
    for col,width in zip('ABCDEFGHI',[36,24,25,20,22,36,14,12,48]):
        sheet.column_dimensions[col].width = width
    destination.parent.mkdir(exist_ok=True)
    wb.save(destination)

if __name__ == '__main__':
    export(json.load(sys.stdin)[0]['results'],Path('private/Kuyavan Cloud Enquiries.xlsx'))

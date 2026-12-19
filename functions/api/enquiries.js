import catalog from '../../catalog.json';

function field(value, max, optional = false) {
  if (typeof value !== 'string' || value.length > max || (!optional && !value.trim()) ||
      /[\x00-\x08\x0b-\x1f]/.test(value)) throw Error('Invalid field');
  return value.trim();
}

export async function onRequest({request,env}) {
  const reject = status => new Response(null,{status});
  if (request.method !== 'POST') return reject(405);
  if (request.headers.get('Origin') && request.headers.get('Origin') !== new URL(request.url).origin) return reject(403);
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') return reject(415);
  if (Number(request.headers.get('Content-Length')) > 65536) return reject(413);
  let params;
  try {
    const raw = await request.text();
    if (raw.length > 65536) return reject(413);
    const {reference,customer,phone,city,notes,products,selections} = JSON.parse(raw);
    if (!/^[a-f0-9]{32}$/.test(field(reference,32)) || !/^\+?[0-9]{10,15}$/.test(field(phone,16)) ||
        !Array.isArray(products) || !Array.isArray(selections) || !selections.length || selections.length > 100)
      return reject(400);
    const rows = selections.map(({id,qty,color=''}) => {
      if (typeof id !== 'string' || !Object.hasOwn(catalog,id) || !products.includes(id) ||
          !Number.isInteger(qty) || qty<1 || qty>9999 ||
          (color !== '' && (id !== 'hex-planter' || !['Black','White','Brown'].includes(color))))
        throw Error('Invalid selection');
      return {id,name:catalog[id],color,qty};
    });
    if (products.some(id=>!rows.some(row=>row.id===id))) return reject(400);
    params = [reference,field(customer,100),phone,field(city,100),field(notes,500,true),JSON.stringify(rows)];
  } catch { return reject(400); }
  try {
    await env.DB.prepare('INSERT INTO enquiries (reference,customer,phone,city,notes,selections) VALUES (?,?,?,?,?,?) ON CONFLICT(reference) DO NOTHING').bind(...params).run();
    return Response.json({reference:params[0]},{status:201});
  } catch { return reject(503); }
}

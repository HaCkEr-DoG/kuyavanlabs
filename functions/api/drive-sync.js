// Only the account-owned Google Apps Script holds the key. Never accept it in a URL.
export async function onRequest({request, env}) {
  const headers = {'Cache-Control':'private, no-store'};
  const deny = status => new Response(null, {status, headers});
  if (request.method !== 'POST' || !env.DRIVE_SYNC_FINGERPRINT) return deny(404);
  const match = /^Bearer ([a-f0-9-]{72})$/i.exec(request.headers.get('Authorization') || '');
  if (!match) return deny(401);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(match[1]));
  const fingerprint = btoa(String.fromCharCode(...new Uint8Array(hash))).replaceAll('+','-').replaceAll('/','_');
  if (fingerprint !== env.DRIVE_SYNC_FINGERPRINT) return deny(401);
  const after = Number(new URL(request.url).searchParams.get('after') || 0);
  if (!Number.isSafeInteger(after) || after < 0) return deny(400);
  const {results} = await env.DB.prepare(
    "SELECT rowid AS cursor,reference,datetime(received_utc,'+330 minutes') AS received,customer,phone,city,notes,selections FROM enquiries WHERE rowid > ? ORDER BY rowid LIMIT 100"
  ).bind(after).all();
  return Response.json(results,{headers});
}

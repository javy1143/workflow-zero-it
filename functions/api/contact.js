// Configure only on Workers Free, using a fixed Cloudflare-verified destination.
// No destination, sender or subject is taken from the visitor.
export async function onRequest({request,env}) {
  const reply = (status, data = {accepted:false}) =>
    Response.json(data, {status,headers:{'Cache-Control':'no-store'}});
  const domain = new URL(request.url);
  if (!['www.workflowzeroit.com','workflowzeroit.com'].includes(domain.hostname)) return reply(403);
  const to = env.VERIFIED_INBOX;
  const ready = Boolean(env.CONTACT_ENABLED === 'verified-free' && env.EMAIL_SEND_TOKEN &&
    /^[a-f0-9]{32}$/i.test(env.EMAIL_ACCOUNT_ID || '') && /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/.test(to || ''));
  if (request.method === 'GET') return reply(200,{ready});
  if (!ready) return reply(503);
  if (request.method !== 'POST') return reply(405);
  if (request.headers.get('Origin') !== domain.origin) return reply(403);
  if (request.headers.get('Content-Type') !== 'application/json') return reply(415);
  const limit = 5000;
  if (Number(request.headers.get('Content-Length')) > limit) return reply(413);
  if (!request.body) return reply(400);
  // Count actual bytes even for streamed requests without a length header.
  const reader = request.body.getReader();
  const bytes = new Uint8Array(limit);
  let size = 0, data;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      if (size + value.byteLength > limit) {
        reader.cancel().catch(() => {});
        return reply(413);
      }
      bytes.set(value, size);
      size += value.byteLength;
    }
    data = JSON.parse(new TextDecoder('utf-8', {fatal:true}).decode(bytes.subarray(0, size)));
  } catch {
    return reply(400);
  } finally {
    reader.releaseLock();
  }
  if (!data || data.website !== '' || !['name','email','message'].every(k => typeof data[k] === 'string' && data[k].trim()) ||
      data.name.length > 80 || data.email.length > 180 || data.message.length > 600 ||
      /[\r\n]/.test(data.name) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return reply(400);
  try {
    const res = await fetch('https://api.cloudflare.com/client/v4/accounts/' + env.EMAIL_ACCOUNT_ID + '/email/sending/send', {
      method:'POST', headers:{Authorization:'Bearer ' + env.EMAIL_SEND_TOKEN,'Content-Type':'application/json'},
      body:JSON.stringify({from:'hello@workflowzeroit.com',to,subject:'Website IT inquiry',
        text:'Website inquiry from ' + data.name.trim() + '\nContact: ' + data.email + '\n\n' + data.message.trim()}),
      signal: AbortSignal.timeout(8500)
    });
    const {success,result} = await res.json();
    if (res.ok && success === true && result?.message_id &&
        [result.delivered,result.queued].some(list => Array.isArray(list) && list.includes(to))) {
      return reply(202,{accepted:true});
    }
  } catch { /* Avoid logging personal details and fall back to the visitor's email app. */ }
  return reply(502);
}

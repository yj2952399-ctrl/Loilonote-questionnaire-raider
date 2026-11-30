const ALLOWED = /(^|\.)loilonote\.app$|(^|\.)loilo\.tv$/;

const CORS: Record<string, string> = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': '*',
  'access-control-expose-headers': '*',
  'access-control-max-age': '86400'
};

const SKIP = new Set(['host','content-length','connection','accept-encoding','origin','referer','cf-connecting-ip','cf-ray','cf-visitor','x-forwarded-proto','x-forwarded-for','cdn-loop']);

const json = (o: unknown, status: number) =>
  new Response(JSON.stringify(o), { status, headers: { ...CORS, 'content-type': 'application/json' } });

export const onRequest = async (ctx: any) => {
  const request: Request = ctx.request;
  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  const u = new URL(request.url);
  const raw = u.searchParams.get('url');
  if (!raw) return json({ error: 'missing url' }, 400);

  let target: URL;
  try { target = new URL(raw); } catch { return json({ error: 'bad url' }, 400); }
  if (target.protocol !== 'https:' && target.protocol !== 'http:') return json({ error: 'bad protocol' }, 400);
  if (!ALLOWED.test(target.hostname) && u.searchParams.get('any') !== '1') {
    return json({ error: `host not allowed: ${target.hostname} (add ?any=1)` }, 403);
  }

  const headers = new Headers();
  request.headers.forEach((v, k) => { if (!SKIP.has(k.toLowerCase())) headers.set(k, v); });
  headers.set('origin', target.origin);
  headers.set('referer', target.origin + '/');

  const init: RequestInit = { method: request.method, headers, redirect: 'follow' };
  if (request.method !== 'GET' && request.method !== 'HEAD') init.body = await request.arrayBuffer();

  const res = await fetch(target.toString(), init);
  const out = new Headers(res.headers);
  Object.entries(CORS).forEach(([k, v]) => out.set(k, v));
  out.delete('content-encoding');
  out.delete('content-length');
  return new Response(res.body, { status: res.status, headers: out });
};
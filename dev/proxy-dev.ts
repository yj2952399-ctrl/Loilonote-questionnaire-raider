import type { IncomingMessage, ServerResponse } from 'node:http';

const SKIP = ['host','content-length','accept-encoding','origin','referer','connection','transfer-encoding'];

export async function proxyRequest(req: IncomingMessage, res: ServerResponse) {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.setHeader('access-control-allow-origin', '*');
    res.setHeader('access-control-allow-methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('access-control-allow-headers', '*');
    res.end();
    return;
  }

  const u = new URL(req.url || '/', 'http://localhost');
  const raw = u.searchParams.get('url');
  if (!raw) { res.statusCode = 400; res.end('missing url'); return; }

  const target = new URL(raw);
  const chunks: Buffer[] = [];
  for await (const c of req) chunks.push(c as Buffer);

  const headers: Record<string, string> = {};
  for (const [k, v] of Object.entries(req.headers)) {
    if (typeof v === 'string' && !SKIP.includes(k)) headers[k] = v;
  }
  headers.origin = target.origin;
  headers.referer = target.origin + '/';

  const upstream = await fetch(target, {
    method: req.method,
    headers,
    body: req.method === 'GET' || req.method === 'HEAD' ? undefined : Buffer.concat(chunks)
  });

  res.statusCode = upstream.status;
  upstream.headers.forEach((v, k) => {
    if (!['content-encoding','content-length','transfer-encoding'].includes(k)) res.setHeader(k, v);
  });
  res.setHeader('access-control-allow-origin', '*');
  res.end(Buffer.from(await upstream.arrayBuffer()));
}
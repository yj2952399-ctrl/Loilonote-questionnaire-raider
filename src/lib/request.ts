import type { BuiltRequest, Config, Target } from '../types';
import { buildCtx, makeAnswer } from './generator';
import { dropHeader, parseHeaders, render, setPath } from './placeholders';

export function wrapUrl(cfg: Config, url: string): string {
  const enc = encodeURIComponent(url);
  switch (cfg.conn.proxy) {
    case 'direct': return url;
    case 'allorigins': return `https://api.allorigins.win/raw?url=${enc}`;
    case 'codetabs': return `https://api.codetabs.com/v1/proxy?quest=${enc}`;
    case 'custom': return (cfg.conn.proxyUrl || '').replace('{{url}}', enc);
    default: return `/api/proxy?url=${enc}`;
  }
}

export function buildRequest(cfg: Config, index: number, target: Target): BuiltRequest {
  const a = cfg.answer;
  const ctx = buildCtx(index, target, a);
  const answer = makeAnswer(a, ctx, render);
  ctx.answer = answer;

  let url = render(cfg.conn.url, ctx);
  if (cfg.conn.cachebuster) url += (url.includes('?') ? '&' : '?') + '_=' + ctx.cachebuster;

  const headers = parseHeaders(render(cfg.conn.headers, ctx));
  const pool = cfg.conn.cookiePool.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  if (cfg.conn.cookieMode === 'strip') dropHeader(headers, 'cookie');
  if (cfg.conn.cookieMode === 'pool' && pool.length) {
    dropHeader(headers, 'cookie');
    headers.Cookie = pool[index % pool.length];
  }
  if (cfg.conn.uheader) headers[cfg.conn.uheader] = crypto.randomUUID();

  let body: string | undefined;
  if (cfg.conn.method !== 'GET') {
    body = render(cfg.conn.body, ctx);
    if (cfg.conn.body.trim().startsWith('{')) {
      try {
        const obj = JSON.parse(body);
        if (!cfg.conn.body.includes('{{answer}}') && a.mode !== 'none') setPath(obj, cfg.answer.nameField || 'answer', answer);
        if (!cfg.conn.body.includes('{{name}}') && a.nameField && ctx.name) setPath(obj, a.nameField, ctx.name);
        if (!cfg.conn.body.includes('{{uuid}}') && a.uidField) setPath(obj, a.uidField, crypto.randomUUID());
        body = JSON.stringify(obj);
      } catch {}
    }
  }
  return { url, headers, body };
}
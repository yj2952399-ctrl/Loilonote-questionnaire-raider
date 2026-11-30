import type { Config, Hooks } from '../types';
import { pickTarget } from './generator';
import { buildRequest, wrapUrl } from './request';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function send(cfg: Config, built: { url: string; headers: Record<string, string>; body?: string }, outer: AbortSignal) {
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  outer.addEventListener('abort', onAbort, { once: true });
  const timer = setTimeout(() => ctrl.abort(), cfg.conn.timeout);
  try {
    return await fetch(wrapUrl(cfg, built.url), {
      method: cfg.conn.method,
      headers: built.headers,
      body: built.body,
      credentials: cfg.conn.cookieMode === 'strip' ? 'omit' : cfg.conn.credentials,
      signal: ctrl.signal,
      cache: 'no-store'
    });
  } finally {
    clearTimeout(timer);
    outer.removeEventListener('abort', onAbort);
  }
}

async function sendWithRetry(cfg: Config, index: number, outer: AbortSignal, hooks: Hooks): Promise<boolean> {
  const target = pickTarget(cfg, index);
  for (let attempt = 0; attempt <= cfg.run.retry; attempt++) {
    if (outer.aborted) return false;
    const started = performance.now();
    try {
      const res = await send(cfg, buildRequest(cfg, index, target), outer);
      const text = await res.text();
      const ms = Math.round(performance.now() - started);
      const good = res.ok && (!cfg.conn.mustContain || text.includes(cfg.conn.mustContain));
      if (good) {
        hooks.onLog({ kind: 'ok', index, msg: `${res.status} ${ms}ms` });
        return true;
      }
      if (attempt === cfg.run.retry) {
        hooks.onLog({ kind: 'err', index, msg: `${res.status} ${ms}ms ${text.slice(0, 120)}` });
        return false;
      }
      hooks.onLog({ kind: 'warn', index, msg: `retry ${attempt + 1} → ${res.status}` });
    } catch (e: any) {
      if (outer.aborted) return false;
      const msg = e?.name === 'AbortError' ? 'timeout' : (e?.message ?? String(e));
      if (attempt === cfg.run.retry) {
        hooks.onLog({ kind: 'err', index, msg: `ERR ${msg}` });
        return false;
      }
      hooks.onLog({ kind: 'warn', index, msg: `retry ${attempt + 1} → ${msg}` });
    }
    await sleep(cfg.run.retryDelay);
  }
  return false;
}

export async function runBatch(cfg: Config, hooks: Hooks, outer: AbortSignal): Promise<void> {
  let next = 0;
  let ok = 0;
  let err = 0;

  const worker = async () => {
    while (!outer.aborted && next < cfg.run.count) {
      const index = next++;
      const good = await sendWithRetry(cfg, index, outer, hooks);
      if (outer.aborted && !good) return;
      good ? ok++ : err++;
      hooks.onProgress({ done: ok + err, ok, err });
      if (outer.aborted) return;
      const j = cfg.run.interval * (cfg.run.jitter / 100);
      const wait = Math.max(0, cfg.run.interval + (Math.random() * 2 - 1) * j);
      if (wait) await sleep(wait);
    }
  };

  await Promise.all(Array.from({ length: Math.min(cfg.run.concurrency, cfg.run.count) }, worker));
}
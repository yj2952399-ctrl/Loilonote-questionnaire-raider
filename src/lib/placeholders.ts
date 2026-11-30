export type Ctx = Record<string, string>;

export function render(tpl: string, ctx: Ctx): string {
  return tpl.replace(/\{\{\s*([\w.\-]+)\s*\}\}/g, (m, k) => (k in ctx ? ctx[k] : m));
}

export function parseHeaders(text: string): Record<string, string> {
  const out: Record<string, string> = {};
  text.split(/\r?\n/).forEach((line) => {
    const t = line.trim();
    if (!t || t.startsWith('#')) return;
    const i = t.indexOf(':');
    if (i < 1) return;
    out[t.slice(0, i).trim()] = t.slice(i + 1).trim();
  });
  return out;
}

export function dropHeader(h: Record<string, string>, name: string) {
  Object.keys(h).forEach((k) => {
    if (k.toLowerCase() === name.toLowerCase()) delete h[k];
  });
}

export function setPath(obj: any, path: string, val: unknown) {
  const parts = path.split('.');
  let o = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (typeof o[parts[i]] !== 'object' || o[parts[i]] === null) o[parts[i]] = {};
    o = o[parts[i]];
  }
  o[parts[parts.length - 1]] = val;
}
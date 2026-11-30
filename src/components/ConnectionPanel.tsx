import type { Config } from '../types';
import { parseCurl } from '../lib/curl';
import { Field } from './Field';
import { Panel } from './Panel';

interface Props {
  cfg: Config;
  setConn: (p: Partial<Config['conn']>) => void;
  onCurl: (msg: string, ok: boolean) => void;
}

export function ConnectionPanel({ cfg, setConn, onCurl }: Props) {
  const importCurl = (raw: string) => {
    const p = parseCurl(raw);
    if (!p) return onCurl('URLを検出できませんでした', false);
    setConn({ url: p.url, method: (p.method as any) ?? cfg.conn.method });
    if (p.headers.length) setConn({ headers: p.headers.join('\n') });
    if (p.body) setConn({ body: p.body });
    onCurl('取り込みました。ID類を {{target.key}} に置換してください', true);
  };

  return (
    <Panel title="1. 接続 / ターゲット">
      <Field label="cURL取込">
        <textarea
          rows={3}
          placeholder="DevTools → Network → 回答送信 → Copy as cURL を貼り付け"
          onChange={(e) => importCurl(e.target.value)}
        />
      </Field>
      <Field label="送信先URL">
        <input value={cfg.conn.url} onChange={(e) => setConn({ url: e.target.value })} placeholder="https://loilonote.app/api/..." />
      </Field>
      <Field label="Method">
        <select value={cfg.conn.method} onChange={(e) => setConn({ method: e.target.value as any })}>
          {['POST', 'PUT', 'PATCH', 'GET'].map((m) => <option key={m}>{m}</option>)}
        </select>
      </Field>
      <Field label="ヘッダー">
        <textarea rows={4} value={cfg.conn.headers} onChange={(e) => setConn({ headers: e.target.value })} />
      </Field>
      <Field label="本文">
        <textarea rows={5} value={cfg.conn.body} onChange={(e) => setConn({ body: e.target.value })} />
      </Field>
      <Field label="Cookie">
        <select value={cfg.conn.cookieMode} onChange={(e) => setConn({ cookieMode: e.target.value as any })}>
          <option value="keep">そのまま送る</option>
          <option value="strip">毎回除去（別人扱い狙い）</option>
          <option value="pool">プールを順番に切替</option>
        </select>
      </Field>
      <Field label="Cookieプール">
        <textarea rows={3} value={cfg.conn.cookiePool} onChange={(e) => setConn({ cookiePool: e.target.value })} placeholder="1行1Cookie" />
      </Field>
      <Field label="プロキシ">
        <select value={cfg.conn.proxy} onChange={(e) => setConn({ proxy: e.target.value as any })}>
          <option value="self">自前 /api/proxy（推奨）</option>
          <option value="direct">なし</option>
          <option value="allorigins">allorigins</option>
          <option value="codetabs">codetabs</option>
          <option value="custom">カスタム</option>
        </select>
      </Field>
      <Field label="プロキシ型">
        <input value={cfg.conn.proxyUrl} onChange={(e) => setConn({ proxyUrl: e.target.value })} />
      </Field>
    </Panel>
  );
}
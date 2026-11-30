import type { Config, RunCfg } from '../types';
import { Field } from './Field';
import { Panel } from './Panel';

interface Props {
  cfg: Config;
  setRun: (p: Partial<RunCfg>) => void;
  setConn: (p: Partial<Config['conn']>) => void;
  running: boolean;
  onStart: () => void;
  onStop: () => void;
  onPreview: () => void;
  onClear: () => void;
}

const nums: [keyof RunCfg, string][] = [
  ['count', '送信数'],
  ['interval', '間隔(ms)'],
  ['jitter', 'ゆらぎ(%)'],
  ['concurrency', '並列数'],
  ['startDelay', '開始遅延(ms)'],
  ['retry', 'リトライ'],
  ['retryDelay', '再試行待機(ms)']
];

export function RunPanel({ cfg, setRun, setConn, running, onStart, onStop, onPreview, onClear }: Props) {
  return (
    <Panel title="3. 実行">
      {nums.map(([k, label]) => (
        <Field key={k} label={label}>
          <input type="number" min={0} value={cfg.run[k]} onChange={(e) => setRun({ [k]: Number(e.target.value) || 0 } as Partial<RunCfg>)} />
        </Field>
      ))}
      <Field label="タイムアウト">
        <input type="number" min={1000} value={cfg.conn.timeout} onChange={(e) => setConn({ timeout: Number(e.target.value) || 1000 })} />
      </Field>
      <Field label="成功条件文字">
        <input value={cfg.conn.mustContain} onChange={(e) => setConn({ mustContain: e.target.value })} placeholder="任意" />
      </Field>
      <Field label="ユニークヘッダー">
        <input value={cfg.conn.uheader} onChange={(e) => setConn({ uheader: e.target.value })} placeholder="X-Device-Id" />
      </Field>
      <Field label="キャッシュ潰し">
        <input type="checkbox" checked={cfg.conn.cachebuster} onChange={(e) => setConn({ cachebuster: e.target.checked })} />
      </Field>

      <div className="buttons">
        <button onClick={onPreview} disabled={running}>プレビュー</button>
        <button className="primary" onClick={onStart} disabled={running}>開始</button>
        <button className="danger" onClick={onStop} disabled={!running}>停止</button>
        <button onClick={onClear}>ログ消去</button>
      </div>
    </Panel>
  );
}
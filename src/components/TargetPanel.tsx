import type { Config, Rotate } from '../types';
import { newTarget } from '../storage';
import { Field } from './Field';
import { Panel } from './Panel';

interface Props {
  cfg: Config;
  setTargets: (t: Config['targets']) => void;
  setRotate: (r: Rotate) => void;
}

export function TargetPanel({ cfg, setTargets, setRotate }: Props) {
  const update = (id: string, patch: Partial<Config['targets'][number]>) =>
    setTargets(cfg.targets.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  return (
    <Panel title="1b. ターゲット">
      <Field label="巡回">
        <select value={cfg.rotate} onChange={(e) => setRotate(e.target.value as Rotate)}>
          <option value="rr">順番</option>
          <option value="random">ランダム</option>
          <option value="first">先頭固定</option>
        </select>
      </Field>
      {cfg.targets.map((t, i) => (
        <div className="target" key={t.id}>
          <div className="target-head">
            <input value={t.label} onChange={(e) => update(t.id, { label: e.target.value })} placeholder={`ターゲット${i + 1}`} />
            <button onClick={() => setTargets(cfg.targets.filter((x) => x.id !== t.id))} disabled={cfg.targets.length < 2}>×</button>
          </div>
          <textarea
            rows={3}
            value={t.vars}
            onChange={(e) => update(t.id, { vars: e.target.value })}
            placeholder={'surveyId=abc123\nquestionId=q1'}
          />
        </div>
      ))}
      <button onClick={() => setTargets([...cfg.targets, newTarget()])}>+ ターゲット追加</button>
      <p className="hint">URL・本文・ヘッダーで <code>{'{{target.key}}'}</code> として展開されます。</p>
    </Panel>
  );
}
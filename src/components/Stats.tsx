import type { Stats as S } from '../types';

export function Stats({ s }: { s: S }) {
  const elapsed = s.startedAt ? (Date.now() - s.startedAt) / 1000 : 0;
  const rps = elapsed > 0.3 ? (s.done / elapsed).toFixed(1) : '0';
  const eta = elapsed > 0.5 && s.done > 0 ? Math.ceil((s.total - s.done) / (s.done / elapsed)) + 's' : '-';
  const pct = s.total ? Math.min(100, (s.done / s.total) * 100) : 0;

  return (
    <div className="stats-wrap">
      <div className="stats">
        {[
          ['送信', s.done, ''],
          ['成功', s.ok, 'ok'],
          ['失敗', s.err, 'err'],
          ['req/s', rps, ''],
          ['残り', eta, '']
        ].map(([label, value, cls]) => (
          <div className="stat" key={String(label)}>
            <b className={String(cls)}>{value}</b>
            <span>{label}</span>
          </div>
        ))}
      </div>
      <div className="bar"><i style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
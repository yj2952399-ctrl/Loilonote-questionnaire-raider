import { useEffect, useRef } from 'react';
import type { LogLine } from '../types';

export function LogView({ lines }: { lines: LogLine[] }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight });
  }, [lines]);

  return (
    <div className="log" ref={ref}>
      {lines.map((l) => (
        <div className="line" key={l.id}>
          <span className="mut">{new Date(l.at).toLocaleTimeString('ja-JP')}</span>{' '}
          <span className={l.kind}>#{l.index + 1} {l.msg}</span>
        </div>
      ))}
    </div>
  );
}
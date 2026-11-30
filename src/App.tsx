import { useCallback, useEffect, useRef, useState } from 'react';
import type { Config, LogLine, Stats as S } from './types';
import { loadConfig, saveConfig } from './storage';
import { runBatch } from './lib/engine';
import { buildRequest } from './lib/request';
import { ConnectionPanel } from './components/ConnectionPanel';
import { TargetPanel } from './components/TargetPanel';
import { AnswerPanel } from './components/AnswerPanel';
import { RunPanel } from './components/RunPanel';
import { Stats } from './components/Stats';
import { LogView } from './components/LogView';

const MAX_LOG = 400;

export default function App() {
  const [cfg, setCfg] = useState<Config>(loadConfig);
  const [lines, setLines] = useState<LogLine[]>([]);
  const [stats, setStats] = useState<S>({ done: 0, ok: 0, err: 0, total: 0, startedAt: 0 });
  const [running, setRunning] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const seq = useRef(0);

  useEffect(() => {
    const t = setTimeout(() => saveConfig(cfg), 250);
    return () => clearTimeout(t);
  }, [cfg]);

  const push = useCallback((kind: LogLine['kind'], index: number, msg: string) => {
    setLines((prev) => {
      const next = [...prev, { id: ++seq.current, at: Date.now(), kind, index, msg }];
      return next.length > MAX_LOG ? next.slice(-MAX_LOG) : next;
    });
  }, []);

  const setConn = (p: Partial<Config['conn']>) => setCfg((c) => ({ ...c, conn: { ...c.conn, ...p } }));
  const setRun = (p: Partial<Config['run']>) => setCfg((c) => ({ ...c, run: { ...c.run, ...p } }));
  const setAnswer = (p: Partial<Config['answer']>) => setCfg((c) => ({ ...c, answer: { ...c.answer, ...p } }));

  const preview = () => {
    if (!cfg.conn.url) return push('err', 0, '送信先URLが空です');
    setLines([]);
    for (let i = 0; i < 5; i++) {
      const built = buildRequest(cfg, i, cfg.targets[i % cfg.targets.length]);
      push('info', i, `${cfg.conn.method} ${built.url}\n${JSON.stringify(built.headers)}\n${built.body ?? ''}`);
    }
  };

  const start = async () => {
    if (!cfg.conn.url) return push('err', 0, '送信先URLが空です');
    setLines([]);
    setStats({ done: 0, ok: 0, err: 0, total: cfg.run.count, startedAt: Date.now() });
    setRunning(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    push('info', 0, `開始: ${cfg.run.count}件 / 並列${cfg.run.concurrency} / 間隔${cfg.run.interval}ms`);
    if (cfg.run.startDelay) await new Promise((r) => setTimeout(r, cfg.run.startDelay));
    try {
      await runBatch(cfg, {
        onLog: (l) => push(l.kind, l.index, l.msg),
        onProgress: (p) => setStats((s) => ({ ...s, ...p }))
      }, ctrl.signal);
    } finally {
      setRunning(false);
      push('info', 0, `終了: 成功${stats.ok} / 失敗${stats.err}`);
    }
  };

  const stop = () => {
    abortRef.current?.abort();
    push('warn', 0, '停止要求');
  };

  return (
    <div className="app">
      <header>
        <h1>Loilo Survey Flooder</h1>
        <span className="badge">v2</span>
      </header>
      <main>
        <div className="col">
          <ConnectionPanel cfg={cfg} setConn={setConn} onCurl={(m, ok) => push(ok ? 'ok' : 'err', 0, m)} />
          <TargetPanel cfg={cfg} setTargets={(targets) => setCfg((c) => ({ ...c, targets }))} setRotate={(rotate) => setCfg((c) => ({ ...c, rotate }))} />
        </div>
        <div className="col">
          <AnswerPanel a={cfg.answer} set={setAnswer} />
        </div>
        <div className="col">
          <RunPanel cfg={cfg} setRun={setRun} setConn={setConn} running={running} onStart={start} onStop={stop} onPreview={preview} onClear={() => setLines([])} />
          <Stats s={stats} />
        </div>
      </main>
      <div className="log-wrap"><LogView lines={lines} /></div>
    </div>
  );
}
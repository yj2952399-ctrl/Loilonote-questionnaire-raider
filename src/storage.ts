import type { Config, Target } from './types';

const KEY = 'loilo-flooder:v2';

export const newTarget = (label = ''): Target => ({
  id: crypto.randomUUID(),
  label,
  vars: ''
});

export function defaults(): Config {
  return {
    conn: {
      url: '',
      method: 'POST',
      headers: 'Content-Type: application/json\nAccept: application/json',
      body: '{"answer":"{{answer}}","name":"{{name}}","clientId":"{{uuid}}","at":"{{iso}}"}',
      cookieMode: 'keep',
      cookiePool: '',
      credentials: 'include',
      proxy: 'self',
      proxyUrl: '/api/proxy?url={{url}}',
      timeout: 15000,
      cachebuster: true,
      mustContain: '',
      uheader: ''
    },
    targets: [newTarget('ターゲット1')],
    rotate: 'rr',
    answer: {
      mode: 'suffix',
      fixed: '了解です',
      list: 'はい\nいいえ\nどちらでもない',
      w1: 'とても,かなり,少し',
      w2: '良い,楽しい,難しい',
      w3: '。,！,。',
      template: '{{rand}}番です',
      suffixLen: 4,
      charset: 'digits',
      prefix: '',
      suffix: '',
      sep: ' ',
      nameOn: true,
      nameField: 'name',
      uidField: 'clientId'
    },
    run: {
      count: 50,
      interval: 60,
      jitter: 30,
      concurrency: 8,
      startDelay: 0,
      retry: 2,
      retryDelay: 300
    }
  };
}

export function loadConfig(): Config {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const p = JSON.parse(raw) as Partial<Config>;
    return {
      conn: { ...base.conn, ...(p.conn ?? {}) },
      targets: Array.isArray(p.targets) && p.targets.length ? p.targets : base.targets,
      rotate: p.rotate ?? base.rotate,
      answer: { ...base.answer, ...(p.answer ?? {}) },
      run: { ...base.run, ...(p.run ?? {}) }
    };
  } catch {
    return base;
  }
}

export function saveConfig(c: Config) {
  try { localStorage.setItem(KEY, JSON.stringify(c)); } catch {}
}
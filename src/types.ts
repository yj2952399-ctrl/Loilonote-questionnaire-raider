export type HttpMethod = 'POST' | 'PUT' | 'PATCH' | 'GET';
export type CookieMode = 'keep' | 'strip' | 'pool';
export type ProxyMode = 'self' | 'direct' | 'allorigins' | 'codetabs' | 'custom';
export type AnswerMode = 'suffix' | 'fixed' | 'pick' | 'pickSuffix' | 'words' | 'number' | 'template' | 'none';
export type Charset = 'digits' | 'lower' | 'upper' | 'alnum';
export type Rotate = 'rr' | 'random' | 'first';
export type Kind = 'ok' | 'err' | 'warn' | 'info';

export interface Conn {
  url: string;
  method: HttpMethod;
  headers: string;
  body: string;
  cookieMode: CookieMode;
  cookiePool: string;
  credentials: RequestCredentials;
  proxy: ProxyMode;
  proxyUrl: string;
  timeout: number;
  cachebuster: boolean;
  mustContain: string;
  uheader: string;
}

export interface Target {
  id: string;
  label: string;
  vars: string;
}

export interface AnswerCfg {
  mode: AnswerMode;
  fixed: string;
  list: string;
  w1: string;
  w2: string;
  w3: string;
  template: string;
  suffixLen: number;
  charset: Charset;
  prefix: string;
  suffix: string;
  sep: string;
  nameOn: boolean;
  nameField: string;
  uidField: string;
}

export interface RunCfg {
  count: number;
  interval: number;
  jitter: number;
  concurrency: number;
  startDelay: number;
  retry: number;
  retryDelay: number;
}

export interface Config {
  conn: Conn;
  targets: Target[];
  rotate: Rotate;
  answer: AnswerCfg;
  run: RunCfg;
}

export interface LogLine {
  id: number;
  at: number;
  kind: Kind;
  index: number;
  msg: string;
}

export interface Stats {
  done: number;
  ok: number;
  err: number;
  total: number;
  startedAt: number;
}

export interface Hooks {
  onLog: (l: Omit<LogLine, 'id' | 'at'>) => void;
  onProgress: (s: Omit<Stats, 'startedAt' | 'total'>) => void;
}

export interface BuiltRequest {
  url: string;
  headers: Record<string, string>;
  body?: string;
}
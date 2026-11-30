import type { AnswerCfg, Charset, Config, Target } from '../types';
import type { Ctx } from './placeholders';

const SURNAME = ['佐藤','鈴木','高橋','田中','伊藤','渡辺','山本','中村','小林','加藤','吉田','山田','佐々木','山口','松本','井上','木村','林','清水','斎藤','森','池田','橋本','石川','前田','藤田','小川','岡田','中島','石井'];
const GIVEN = ['陽翔','湊','樹','悠真','大和','颯太','蓮','結菜','陽菜','芽依','凛','葵','紬','美咲','さくら','結衣','心春','彩花','遥','咲良'];

const CHARSETS: Record<Charset, string> = {
  digits: '0123456789',
  lower: 'abcdefghijklmnopqrstuvwxyz',
  upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  alnum: 'abcdefghijklmnopqrstuvwxyz0123456789'
};

export const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)];

export function randStr(len: number, cs: Charset): string {
  const pool = CHARSETS[cs] ?? CHARSETS.digits;
  let s = '';
  for (let i = 0; i < len; i++) s += pool[Math.floor(Math.random() * pool.length)];
  return s;
}

export function parseVars(text: string): Record<string, string> {
  const o: Record<string, string> = {};
  text.split(/\r?\n/).forEach((line) => {
    const i = line.indexOf('=');
    if (i > 0) o[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  });
  return o;
}

export function buildCtx(index: number, target: Target, a: AnswerCfg): Ctx {
  const ctx: Ctx = {
    i: String(index + 1),
    uuid: crypto.randomUUID(),
    ts: String(Date.now()),
    iso: new Date().toISOString(),
    cachebuster: Math.random().toString(36).slice(2),
    rand: randStr(a.suffixLen, a.charset),
    randAlnum: randStr(a.suffixLen, 'alnum'),
    name: a.nameOn ? `${pick(SURNAME)} ${pick(GIVEN)}` : ''
  };
  for (const [k, v] of Object.entries(parseVars(target.vars))) ctx[`target.${k}`] = v;
  return ctx;
}

const splitList = (s: string) => s.split(/[\r\n,]+/).map((x) => x.trim()).filter(Boolean);

export function makeAnswer(a: AnswerCfg, ctx: Ctx, render: (t: string, c: Ctx) => string): string {
  const fixed = a.fixed;
  const suffix = a.prefix + randStr(a.suffixLen, a.charset) + a.suffix;
  const list = splitList(a.list);

  switch (a.mode) {
    case 'fixed': return fixed;
    case 'suffix': return fixed + a.sep + suffix;
    case 'pick': return list.length ? pick(list) : fixed;
    case 'pickSuffix': return (list.length ? pick(list) : fixed) + a.sep + suffix;
    case 'words': {
      const w1 = splitList(a.w1), w2 = splitList(a.w2), w3 = splitList(a.w3);
      return (w1.length ? pick(w1) : '') + (w2.length ? pick(w2) : '') + (w3.length ? pick(w3) : '');
    }
    case 'number': {
      const m = fixed.match(/(-?\d+)\s*[-〜~]\s*(-?\d+)/);
      if (m) {
        const lo = Number(m[1]), hi = Number(m[2]);
        return String(Math.floor(Math.random() * (hi - lo + 1)) + lo);
      }
      return String(Math.floor(Math.random() * 100));
    }
    case 'template': return render(a.template, ctx);
    default: return '';
  }
}

export function pickTarget(cfg: Config, index: number): Target {
  const list = cfg.targets.length ? cfg.targets : [{ id: 'x', label: '', vars: '' }];
  if (cfg.rotate === 'random') return pick(list);
  if (cfg.rotate === 'first') return list[0];
  return list[index % list.length];
}
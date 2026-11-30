import type { AnswerCfg, AnswerMode, Charset } from '../types';
import { Field } from './Field';
import { Panel } from './Panel';

interface Props {
  a: AnswerCfg;
  set: (p: Partial<AnswerCfg>) => void;
}

const MODES: [AnswerMode, string][] = [
  ['suffix', '固定文＋末尾ランダム'],
  ['fixed', '固定文'],
  ['pick', 'リストからランダム'],
  ['pickSuffix', 'リスト＋末尾乱数'],
  ['words', '単語合成'],
  ['number', '数値ランダム（1-5形式）'],
  ['template', '自由テンプレート'],
  ['none', '回答なし']
];

export function AnswerPanel({ a, set }: Props) {
  const needs = (m: AnswerMode[]) => m.includes(a.mode);
  return (
    <Panel title="2. 回答生成">
      <Field label="モード">
        <select value={a.mode} onChange={(e) => set({ mode: e.target.value as AnswerMode })}>
          {MODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      {needs(['fixed', 'suffix', 'pick', 'pickSuffix', 'number']) && (
        <Field label="固定文">
          <textarea rows={2} value={a.fixed} onChange={(e) => set({ fixed: e.target.value })} />
        </Field>
      )}
      {needs(['pick', 'pickSuffix']) && (
        <Field label="回答リスト">
          <textarea rows={4} value={a.list} onChange={(e) => set({ list: e.target.value })} />
        </Field>
      )}
      {needs(['words']) && (
        <>
          <Field label="単語A"><input value={a.w1} onChange={(e) => set({ w1: e.target.value })} /></Field>
          <Field label="単語B"><input value={a.w2} onChange={(e) => set({ w2: e.target.value })} /></Field>
          <Field label="語尾"><input value={a.w3} onChange={(e) => set({ w3: e.target.value })} /></Field>
        </>
      )}
      {needs(['template']) && (
        <Field label="テンプレ"><input value={a.template} onChange={(e) => set({ template: e.target.value })} /></Field>
      )}

      <h3>乱数サフィックス</h3>
      <Field label="桁数">
        <input type="number" min={1} max={12} value={a.suffixLen} onChange={(e) => set({ suffixLen: Number(e.target.value) || 1 })} />
      </Field>
      <Field label="文字種">
        <select value={a.charset} onChange={(e) => set({ charset: e.target.value as Charset })}>
          <option value="digits">数字</option>
          <option value="lower">英小文字</option>
          <option value="upper">英大文字</option>
          <option value="alnum">英数字</option>
        </select>
      </Field>
      <Field label="接頭辞"><input value={a.prefix} onChange={(e) => set({ prefix: e.target.value })} /></Field>
      <Field label="接尾辞"><input value={a.suffix} onChange={(e) => set({ suffix: e.target.value })} /></Field>
      <Field label="区切り"><input value={a.sep} onChange={(e) => set({ sep: e.target.value })} /></Field>

      <h3>別人化</h3>
      <Field label="名前生成">
        <input type="checkbox" checked={a.nameOn} onChange={(e) => set({ nameOn: e.target.checked })} />
      </Field>
      <Field label="名前フィールド"><input value={a.nameField} onChange={(e) => set({ nameField: e.target.value })} /></Field>
      <Field label="IDフィールド"><input value={a.uidField} onChange={(e) => set({ uidField: e.target.value })} /></Field>
    </Panel>
  );
}
/*
 * トレースのセル値・記述解答の「正規化」と「比較」を一手に引き受けるモジュール。
 * 学習者の入力（常に文字列）も、JSON で与えた正解値も、いったん TraceValue に変換してから比較する。
 */
import type { TraceValue } from './types';
import { FLOAT_EPSILON } from './constants';

/**
 * 全角→半角の正規化。
 * WHY: 日本語IMEは全角の数字・括弧・カンマ（１ ｛ ， 、 −）を入力しがち。
 *      これらを半角化しないと、内容が正しい解答でも「不一致」と判定されてしまう。
 */
export function normalizeWidth(input: string): string {
  // 全角ASCII（！〜～）を半角へ一括変換する。
  let s = input.replace(/[！-～]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 0xfee0),
  );
  // 上の範囲外の記号を個別に変換する。
  s = s
    .replace(/　/g, ' ') // 全角スペース
    .replace(/[、，]/g, ',') // 、 ，→ ,（配列の区切り）
    .replace(/[−－]/g, '-'); // − － → -（マイナス）
  return s;
}

// 整数・実数のリテラルにマッチする正規表現。
const NUMERIC_RE = /^-?\d+(\.\d+)?$/;

/**
 * 学習者が入力した1セルの文字列を TraceValue に解釈する。
 * 空欄は「未入力」を表す null を返す（擬似言語の「未定義」とは区別する）。
 */
export function parseCell(raw: string): TraceValue | null {
  const s = normalizeWidth(raw).trim();
  if (s === '') return null;
  return parseToken(s);
}

// 正規化済みの非空トークンを TraceValue へ変換する。
function parseToken(s: string): TraceValue {
  if (s === '未定義') return { kind: 'undef' };
  const lower = s.toLowerCase();
  // 真偽値。日本語の 真/偽 も受け付ける。
  if (lower === 'true' || s === '真') return { kind: 'boolean', value: true };
  if (lower === 'false' || s === '偽') return { kind: 'boolean', value: false };
  // 波括弧で囲まれていれば配列とみなす。
  if (s.startsWith('{') && s.endsWith('}')) {
    return { kind: 'array', value: parseArrayBody(s.slice(1, -1)) };
  }
  if (NUMERIC_RE.test(s)) return { kind: 'number', value: Number(s) };
  return { kind: 'string', value: s };
}

// 配列の中身（外側の波括弧を除いた文字列）をトップレベルのカンマで分割して解釈する。
// ネストした波括弧内のカンマでは分割しない（2次元配列に対応するため）。
function parseArrayBody(body: string): TraceValue[] {
  const trimmed = body.trim();
  if (trimmed === '') return [];
  const elements: TraceValue[] = [];
  let depth = 0;
  let current = '';
  for (const ch of trimmed) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    if (ch === ',' && depth === 0) {
      elements.push(parseToken(current.trim() || '""'));
      current = '';
    } else {
      current += ch;
    }
  }
  elements.push(parseToken(current.trim() || '""'));
  return elements;
}

/** TraceValue を表示用の文字列に整形する（正解の提示や差分表示で使う）。 */
export function formatValue(v: TraceValue): string {
  switch (v.kind) {
    case 'number':
      return String(v.value);
    case 'string':
      return v.value;
    case 'boolean':
      return v.value ? 'true' : 'false';
    case 'undef':
      return '未定義';
    case 'array':
      return `{${v.value.map(formatValue).join(', ')}}`;
  }
}

/** 2つの TraceValue が同値か判定する。kind が異なれば常に不一致。 */
export function valuesEqual(a: TraceValue, b: TraceValue): boolean {
  // kind ごとに対で判定する。こうすると 数値0 と 論理false のような取り違えを防げる。
  if (a.kind === 'number' && b.kind === 'number') {
    return Math.abs(a.value - b.value) < FLOAT_EPSILON;
  }
  if (a.kind === 'string' && b.kind === 'string') return a.value === b.value;
  if (a.kind === 'boolean' && b.kind === 'boolean') return a.value === b.value;
  if (a.kind === 'undef' && b.kind === 'undef') return true;
  if (a.kind === 'array' && b.kind === 'array') {
    if (a.value.length !== b.value.length) return false;
    return a.value.every((el, i) => valuesEqual(el, b.value[i]));
  }
  return false;
}

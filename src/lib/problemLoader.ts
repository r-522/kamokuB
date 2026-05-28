/*
 * 問題データに対する補助ロジック。
 *   - 擬似言語ソースからの変数抽出（トレース表の列の自動生成）
 *   - カテゴリ絞り込みと次問の選択
 */
import type { Problem, Category } from './types';
import { ALL_CATEGORIES, WRONG_PROBLEM_WEIGHT } from './constants';

// 擬似言語の型名。宣言行の検出に使う。
const TYPE_GROUP = '整数型|実数型|論理型|文字型|文字列型';
// 「型名」または「型名の配列」「型名の二次元配列」「型名の配列の配列」に一致する接頭辞。
const TYPE_PREFIX = `(?:${TYPE_GROUP})(?:の(?:二次元)?配列|の配列の配列)?`;
const DECL_RE = new RegExp(`${TYPE_PREFIX}\\s*[:：]\\s*([^\\n]*)`);
const PARAM_RE = new RegExp(`${TYPE_PREFIX}\\s*[:：]\\s*(.+)`);
// for ( 変数 を … ) の制御変数。
const FOR_RE = /for\s*[(（]\s*([^\s　]+)\s*を/;

// 文字列の先頭から、区切り記号の手前までを識別子として取り出す。
// 例: "arr[i]" → "arr", "n)" → "n", "sum ← 0" → "sum"
function identifierOf(segment: string): string {
  const t = segment.trim();
  const m = t.match(/^[^\s　,，←(（)）{}[\]:：]+/);
  return m ? m[0] : '';
}

/**
 * 擬似言語ソースから変数・配列名を、宣言の出現順に重複なく抽出する。
 * WHY 正規表現で十分な理由:
 *   IPA の宣言は行指向で規則的なので本格的な構文解析は不要。列見出しに使う「名前」だけ取れればよい。
 */
export function extractVariables(code: string): string[] {
  const names: string[] = [];
  const add = (raw: string) => {
    if (raw && !names.includes(raw)) names.push(raw);
  };

  for (const line of code.split('\n')) {
    const trimmed = line.trim();

    if (trimmed.startsWith('○')) {
      // 関数・手続の宣言行。関数名や戻り値型は変数ではないので、括弧内の仮引数だけを拾う。
      const paren = trimmed.match(/[(（]([^)）]*)[)）]/);
      if (paren) {
        for (const part of paren[1].split(/[,，]/)) {
          const m = part.match(PARAM_RE);
          if (m) add(identifierOf(m[1]));
        }
      }
      continue;
    }

    // 通常の変数・配列宣言。
    const m = line.match(DECL_RE);
    if (m) {
      // 初期化（←）がある場合は名前部分だけを対象にする。
      const beforeAssign = m[1].split('←')[0];
      for (const piece of beforeAssign.split(/[,，]/)) {
        add(identifierOf(piece));
      }
    }

    // for ループの制御変数（明示宣言が無いことがあるため別途拾う）。
    const f = line.match(FOR_RE);
    if (f) add(identifierOf(f[1]));
  }

  return names;
}

/**
 * トレース表の列を決める。
 * 作問者が traceAnswer.columns を明示していればそれを最優先し、無ければソースから抽出する。
 */
export function resolveColumns(problem: Problem): string[] {
  const authored = problem.traceAnswer?.columns;
  if (authored && authored.length > 0) return authored;
  return extractVariables(problem.code);
}

/** カテゴリで問題を絞り込む。'all' は全件。 */
export function filterByCategory(
  problems: Problem[],
  category: Category | typeof ALL_CATEGORIES,
): Problem[] {
  if (category === ALL_CATEGORIES) return problems;
  return problems.filter((p) => p.category === category);
}

/** 順送りで次の問題を返す（末尾まで来たら先頭へ戻り、無限に出題できる）。 */
export function pickNextSequential(
  pool: Problem[],
  currentId: string | null,
): Problem | null {
  if (pool.length === 0) return null;
  if (currentId === null) return pool[0];
  const idx = pool.findIndex((p) => p.id === currentId);
  const nextIdx = idx === -1 ? 0 : (idx + 1) % pool.length;
  return pool[nextIdx];
}

/**
 * ランダムに次の問題を返す。
 * 直近で間違えた問題を重み付けして出やすくし、直前と同じ問題は避ける。
 * rng は差し替え可能にしてテストしやすくする。
 */
export function pickRandom(
  pool: Problem[],
  wrongIds: Set<string>,
  currentId: string | null,
  rng: () => number = Math.random,
): Problem | null {
  if (pool.length === 0) return null;
  if (pool.length === 1) return pool[0];

  const candidates = pool.filter((p) => p.id !== currentId);
  const weights = candidates.map((p) =>
    wrongIds.has(p.id) ? WRONG_PROBLEM_WEIGHT : 1,
  );
  const total = weights.reduce((sum, w) => sum + w, 0);

  let r = rng() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r < 0) return candidates[i];
  }
  return candidates[candidates.length - 1];
}

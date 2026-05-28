/*
 * アプリ全体で使う定数。マジックナンバー・キー文字列はここに集約する。
 */

// 出題カテゴリ。科目Bで頻出のアルゴリズム類型に対応させる。
export const CATEGORIES = [
  '分岐',
  '繰返し',
  '配列',
  '再帰',
  '文字列',
  '探索',
  '整列',
  'スタック・キュー',
] as const;

export type Category = (typeof CATEGORIES)[number];

// localStorage のキー。
// WHY: スキーマを変更したときに旧バージョンのデータと衝突しないよう、末尾にバージョンを含める。
export const HISTORY_STORAGE_KEY = 'kamokub:history:v1';

// 数値トレースの一致判定に使う許容誤差。
// WHY: 実数型の演算で 3 と 3.0 を同値とみなし、浮動小数点の丸め誤差（例 0.1 + 0.2）も吸収するため。
export const FLOAT_EPSILON = 1e-9;

// 難易度の下限・上限。
export const MIN_DIFFICULTY = 1;
export const MAX_DIFFICULTY = 5;

// 出題モード。
export const STUDY_MODES = ['random', 'sequential'] as const;
export type StudyMode = (typeof STUDY_MODES)[number];

// カテゴリ絞り込みで「すべて」を表す値。
export const ALL_CATEGORIES = 'all';

// 間違えた問題をランダム出題で何倍出やすくするかの重み。
// WHY: 一度間違えた問題を優先的に再出題して復習を促すため。
export const WRONG_PROBLEM_WEIGHT = 3;

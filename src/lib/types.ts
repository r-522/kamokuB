/*
 * アプリ全体で共有する型定義。
 */
import type { Category } from './constants';

export type { Category };

/**
 * トレースの1セルが取り得る値。
 * 学習者が入力した文字列も、JSON で与えた正解値も、すべてこのタグ付きユニオンに正規化してから比較する。
 * WHY タグ付きにする理由:
 *   数値 0 と論理値 false、空文字列 "" と 未定義 などを、JavaScript の緩い等価比較
 *   （0 == false、"" == false など）で取り違えないようにするため。kind を見て厳密に判定する。
 */
export type TraceValue =
  | { kind: 'number'; value: number }
  | { kind: 'string'; value: string }
  | { kind: 'boolean'; value: boolean }
  | { kind: 'undef' } // 擬似言語の「未定義」
  | { kind: 'array'; value: TraceValue[] }; // {1, 2, 3} や 2次元 {{1,2},{3,4}}

/** 正解トレースの1ステップ。 */
export interface TraceStep {
  /** 1始まりのステップ番号。 */
  step: number;
  /** そのステップで実行した行番号（1始まり、コード表示の行番号と一致させる）。 */
  line: number;
  /**
   * 列名→値の対応。
   * そのステップで学習者に埋めさせたい変数だけを持つ（疎）。値が変化しない変数は省略してよい。
   */
  values: Record<string, TraceValue>;
}

/** 1問分の正解トレース。 */
export interface TraceAnswer {
  /** 変数列の並び順。作問者が明示する（自動抽出はあくまで補助）。 */
  columns: string[];
  steps: TraceStep[];
}

export interface Choice {
  text: string;
}

/** 1問分の問題データ。content collection から読み込み、島へ渡す際の素のデータ形。 */
export interface Problem {
  id: string;
  title: string;
  /** 難易度 1〜5。 */
  difficulty: number;
  category: Category;
  /** 擬似言語のソース（改行区切り）。 */
  code: string;
  questionText: string;
  /** 多肢選択の選択肢。expectedAnswer と排他。 */
  choices?: Choice[];
  /** choices の正解インデックス（0始まり）。 */
  correctIndex?: number;
  /** 記述解答の正解。choices と排他。 */
  expectedAnswer?: string;
  /** 正解トレース（任意。トレース練習に向く問題のみ）。 */
  traceAnswer?: TraceAnswer;
  /** 解答後に表示する解説。 */
  explanation: string;
  /** 関連する解説ドキュメントの参照キー（reference の id）。無い場合は category で代替する。 */
  reference?: string;
}

/** 右ペインに表示する解説ドキュメント（Markdown をビルド時に HTML 化したもの）。 */
export interface ReferenceDoc {
  id: string;
  title: string;
  category?: Category;
  summary?: string;
  html: string;
}

/** 学習者がトレース表に入力した1行分。値はすべて生の文字列で保持する。 */
export interface LearnerTraceRow {
  /** 実行行の入力（文字列）。 */
  line: string;
  /** 列名→生入力文字列。 */
  values: Record<string, string>;
}

/** 学習者トレース全体。ステップ番号は配列インデックス + 1 とする。 */
export type LearnerTrace = LearnerTraceRow[];

/** 1セルの採点結果。 */
export type CellResult =
  | { status: 'correct' }
  | { status: 'wrong'; expectedDisplay: string }
  | { status: 'missing'; expectedDisplay: string } // 正解値があるのに未入力
  | { status: 'extra' } // 正解側に値が無いのに入力されている（参考扱い）
  | { status: 'none' }; // 採点対象外（正解値も入力も無い）

/** トレース1行分の採点結果。 */
export interface RowResult {
  step: number;
  /** 実行行セルが正しいか。 */
  lineCorrect: boolean;
  /** 列名→セル採点結果。 */
  cells: Record<string, CellResult>;
}

/** トレース全体の採点結果。 */
export interface TraceResult {
  rows: RowResult[];
  allCorrect: boolean;
  correctCells: number;
  totalExpectedCells: number;
}

/** 解答履歴の1エントリ。 */
export interface HistoryEntry {
  attempts: number;
  correct: number;
  /** 直近の解答で間違えたか。再出題の重み付けに使う。 */
  lastWrong: boolean;
}

/** 問題ID→履歴。 */
export type History = Record<string, HistoryEntry>;

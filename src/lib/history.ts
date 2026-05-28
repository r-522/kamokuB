/*
 * 解答履歴の永続化（localStorage）と集計。
 * 履歴の更新は純粋関数で行い、保存・読込だけが副作用を持つ。
 */
import type { History, HistoryEntry } from './types';
import { HISTORY_STORAGE_KEY } from './constants';

// localStorage は水和初期やプライベートモードで使えないことがあるため、必ずガードする。
function canUseStorage(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.localStorage !== 'undefined'
  );
}

/** 履歴を読み込む。未保存・破損時は空オブジェクトを返す。 */
export function loadHistory(): History {
  if (!canUseStorage()) return {};
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    // 壊れたデータで落ちないよう、オブジェクトであることだけ確認する。
    if (parsed && typeof parsed === 'object') return parsed as History;
    return {};
  } catch {
    return {};
  }
}

/** 履歴を保存する。容量超過などの失敗は黙って無視する（学習は継続できる）。 */
export function saveHistory(history: History): void {
  if (!canUseStorage()) return;
  try {
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch {
    // 保存できなくても致命的ではないため、何もしない。
  }
}

/** 1回の解答結果を反映した新しい History を返す（純粋関数）。 */
export function recordAttempt(
  history: History,
  problemId: string,
  wasCorrect: boolean,
): History {
  const prev: HistoryEntry = history[problemId] ?? {
    attempts: 0,
    correct: 0,
    lastWrong: false,
  };
  const next: HistoryEntry = {
    attempts: prev.attempts + 1,
    correct: prev.correct + (wasCorrect ? 1 : 0),
    lastWrong: !wasCorrect,
  };
  return { ...history, [problemId]: next };
}

/** 全体の正答率（0〜1）。試行が無ければ 0 を返す。 */
export function getCorrectRate(history: History): number {
  let attempts = 0;
  let correct = 0;
  for (const entry of Object.values(history)) {
    attempts += entry.attempts;
    correct += entry.correct;
  }
  return attempts === 0 ? 0 : correct / attempts;
}

/** 全体の試行回数。 */
export function getTotalAttempts(history: History): number {
  let attempts = 0;
  for (const entry of Object.values(history)) attempts += entry.attempts;
  return attempts;
}

/** 直近の解答で間違えた問題IDの集合。再出題の重み付けに使う。 */
export function getWrongIds(history: History): Set<string> {
  const ids = new Set<string>();
  for (const [id, entry] of Object.entries(history)) {
    if (entry.lastWrong) ids.add(id);
  }
  return ids;
}

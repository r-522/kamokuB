/*
 * 解答欄（多肢選択 / 記述）の正誤判定。
 */
import type { Problem } from './types';
import { normalizeWidth } from './valueNormalize';

export type AnswerKind = 'choice' | 'text';

/** 問題が多肢選択か記述かを判定する。 */
export function getAnswerKind(problem: Problem): AnswerKind {
  return problem.choices && problem.choices.length > 0 ? 'choice' : 'text';
}

/** 多肢選択の正誤判定。 */
export function isChoiceCorrect(problem: Problem, selectedIndex: number): boolean {
  return (
    problem.correctIndex !== undefined && selectedIndex === problem.correctIndex
  );
}

/** 記述解答の正誤判定。全角/半角と前後空白の差を吸収して比較する。 */
export function isTextCorrect(problem: Problem, input: string): boolean {
  if (problem.expectedAnswer === undefined) return false;
  return normalizeAnswer(input) === normalizeAnswer(problem.expectedAnswer);
}

function normalizeAnswer(s: string): string {
  return normalizeWidth(s).trim();
}

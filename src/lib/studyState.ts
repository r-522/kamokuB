/*
 * 学習画面の状態管理（useReducer 用）。
 * 状態遷移をここに集約し、島コンポーネント（StudyApp）は描画と dispatch に専念させる。
 * 副作用（localStorage 保存）は持たず、履歴更新も純粋関数で行う。
 */
import type {
  Problem,
  LearnerTrace,
  TraceResult,
  History,
  Category,
} from './types';
import type { StudyMode } from './constants';
import { ALL_CATEGORIES } from './constants';
import {
  filterByCategory,
  pickNextSequential,
  pickRandom,
} from './problemLoader';
import { getWrongIds, recordAttempt } from './history';
import {
  getAnswerKind,
  isChoiceCorrect,
  isTextCorrect,
} from './answerChecker';
import { checkTrace } from './traceChecker';

export type CategoryFilter = Category | typeof ALL_CATEGORIES;

export interface StudyState {
  allProblems: Problem[];
  mode: StudyMode;
  category: CategoryFilter;
  currentId: string | null;
  /** 解答済みか（解説の展開・正誤表示に使う）。 */
  answered: boolean;
  selectedChoice: number | null;
  freeText: string;
  isCorrect: boolean | null;
  /** トレース表の入力内容。 */
  learnerTrace: LearnerTrace;
  /** トレース採点結果（未採点は null）。 */
  traceResult: TraceResult | null;
  history: History;
}

export type StudyAction =
  | { type: 'hydrate'; history: History }
  | { type: 'setMode'; mode: StudyMode }
  | { type: 'setCategory'; category: CategoryFilter }
  | { type: 'selectChoice'; index: number }
  | { type: 'setFreeText'; text: string }
  | { type: 'submit' }
  | { type: 'next' }
  | { type: 'setTraceCell'; row: number; column: string; value: string }
  | { type: 'setTraceLine'; row: number; value: string }
  | { type: 'checkTrace' }
  | { type: 'resetTrace' };

/** 現在の問題を取得する。 */
export function getCurrentProblem(state: StudyState): Problem | null {
  return state.allProblems.find((p) => p.id === state.currentId) ?? null;
}

// 問題に対応する空のトレース（正解と同じ行数の空行）を作る。
function blankTrace(problem: Problem | null): LearnerTrace {
  if (!problem?.traceAnswer) return [];
  return problem.traceAnswer.steps.map(() => ({ line: '', values: {} }));
}

// 新しい問題を開始する際の状態リセット。
function startProblem(state: StudyState, problem: Problem | null): StudyState {
  return {
    ...state,
    currentId: problem?.id ?? null,
    answered: false,
    selectedChoice: null,
    freeText: '',
    isCorrect: null,
    learnerTrace: blankTrace(problem),
    traceResult: null,
  };
}

/** 初期状態を作る。最初の問題（順送りの先頭）を選んでおく。 */
export function createInitialState(allProblems: Problem[]): StudyState {
  const base: StudyState = {
    allProblems,
    mode: 'random',
    category: ALL_CATEGORIES,
    currentId: null,
    answered: false,
    selectedChoice: null,
    freeText: '',
    isCorrect: null,
    learnerTrace: [],
    traceResult: null,
    history: {},
  };
  const first = allProblems[0] ?? null;
  return startProblem(base, first);
}

// 現在のカテゴリで絞り込んだ出題プール。
function currentPool(state: StudyState): Problem[] {
  return filterByCategory(state.allProblems, state.category);
}

export function studyReducer(state: StudyState, action: StudyAction): StudyState {
  switch (action.type) {
    case 'hydrate':
      return { ...state, history: action.history };

    case 'setMode':
      return { ...state, mode: action.mode };

    case 'setCategory': {
      const pool = filterByCategory(state.allProblems, action.category);
      const next = pool[0] ?? null; // カテゴリ変更時は先頭から提示する
      return startProblem({ ...state, category: action.category }, next);
    }

    case 'selectChoice':
      // 解答後は選択を変更できない。
      if (state.answered) return state;
      return { ...state, selectedChoice: action.index };

    case 'setFreeText':
      if (state.answered) return state;
      return { ...state, freeText: action.text };

    case 'submit': {
      const problem = getCurrentProblem(state);
      if (problem === null || state.answered) return state;
      let correct = false;
      if (getAnswerKind(problem) === 'choice') {
        if (state.selectedChoice === null) return state; // 未選択なら確定しない
        correct = isChoiceCorrect(problem, state.selectedChoice);
      } else {
        if (state.freeText.trim() === '') return state;
        correct = isTextCorrect(problem, state.freeText);
      }
      return {
        ...state,
        answered: true,
        isCorrect: correct,
        history: recordAttempt(state.history, problem.id, correct),
      };
    }

    case 'next': {
      const pool = currentPool(state);
      const next =
        state.mode === 'random'
          ? pickRandom(pool, getWrongIds(state.history), state.currentId)
          : pickNextSequential(pool, state.currentId);
      return startProblem(state, next);
    }

    case 'setTraceCell': {
      const learnerTrace = state.learnerTrace.map((row, i) =>
        i === action.row
          ? { ...row, values: { ...row.values, [action.column]: action.value } }
          : row,
      );
      return { ...state, learnerTrace };
    }

    case 'setTraceLine': {
      const learnerTrace = state.learnerTrace.map((row, i) =>
        i === action.row ? { ...row, line: action.value } : row,
      );
      return { ...state, learnerTrace };
    }

    case 'checkTrace': {
      const problem = getCurrentProblem(state);
      if (!problem?.traceAnswer) return state;
      return {
        ...state,
        traceResult: checkTrace(problem.traceAnswer, state.learnerTrace),
      };
    }

    case 'resetTrace':
      return {
        ...state,
        learnerTrace: blankTrace(getCurrentProblem(state)),
        traceResult: null,
      };
  }
}

import { useEffect, useReducer } from 'react';
import styles from './StudyApp.module.css';
import type { Problem, ReferenceDoc } from '../lib/types';
import {
  createInitialState,
  studyReducer,
  getCurrentProblem,
} from '../lib/studyState';
import {
  loadHistory,
  saveHistory,
  getCorrectRate,
  getTotalAttempts,
} from '../lib/history';
import CategoryFilter from './CategoryFilter';
import ProblemPanel from './ProblemPanel';
import ReferencePane from './ReferencePane';
import TraceTable from './TraceTable';

interface Props {
  problems: Problem[];
  references: ReferenceDoc[];
}

/**
 * 唯一のインタラクティブ島。3つのペイン（出題・解説・トレース）を1つの状態木で束ねる。
 * WHY 単一の島にする理由:
 *   3ペインは「次の問題」「解答」のたびに必ず連動するので、共有の useReducer で扱うのが最も単純。
 *   島を分割すると島間でのstate共有（nanostores等）が必要になり、利点が無い。
 */
export default function StudyApp({ problems, references }: Props) {
  const [state, dispatch] = useReducer(studyReducer, problems, createInitialState);

  // 初回マウント時に localStorage から履歴を読み込む（水和後に実行される）。
  useEffect(() => {
    dispatch({ type: 'hydrate', history: loadHistory() });
  }, []);

  // 履歴が変わるたびに保存する。
  useEffect(() => {
    saveHistory(state.history);
  }, [state.history]);

  const problem = getCurrentProblem(state);
  const attempts = getTotalAttempts(state.history);
  const rate = getCorrectRate(state.history);

  return (
    <div className={styles.app}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>基本情報技術者試験 科目B</h1>
          <p className={styles.subtitle}>擬似言語トレーニング</p>
        </div>
        <dl className={styles.stats}>
          <div className={styles.stat}>
            <dt>解答数</dt>
            <dd>{attempts}</dd>
          </div>
          <div className={styles.stat}>
            <dt>正答率</dt>
            <dd>{attempts === 0 ? '—' : `${Math.round(rate * 100)}%`}</dd>
          </div>
        </dl>
      </header>

      <CategoryFilter
        mode={state.mode}
        category={state.category}
        onModeChange={(mode) => dispatch({ type: 'setMode', mode })}
        onCategoryChange={(category) => dispatch({ type: 'setCategory', category })}
      />

      {problem ? (
        <div className={styles.layout}>
          <div className={styles.left}>
            <ProblemPanel
              problem={problem}
              answered={state.answered}
              selectedChoice={state.selectedChoice}
              freeText={state.freeText}
              isCorrect={state.isCorrect}
              onSelectChoice={(index) => dispatch({ type: 'selectChoice', index })}
              onChangeFreeText={(text) => dispatch({ type: 'setFreeText', text })}
              onSubmit={() => dispatch({ type: 'submit' })}
              onNext={() => dispatch({ type: 'next' })}
            />
          </div>
          <div className={styles.right}>
            <div className={styles.region}>
              <ReferencePane problem={problem} references={references} />
            </div>
            <div className={styles.region}>
              <TraceTable
                problem={problem}
                trace={state.learnerTrace}
                result={state.traceResult}
                onCellChange={(row, column, value) =>
                  dispatch({ type: 'setTraceCell', row, column, value })
                }
                onLineChange={(row, value) =>
                  dispatch({ type: 'setTraceLine', row, value })
                }
                onCheck={() => dispatch({ type: 'checkTrace' })}
                onReset={() => dispatch({ type: 'resetTrace' })}
              />
            </div>
          </div>
        </div>
      ) : (
        <p className={styles.empty}>該当する問題がありません。</p>
      )}
    </div>
  );
}

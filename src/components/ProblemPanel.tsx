import styles from './ProblemPanel.module.css';
import type { Problem } from '../lib/types';
import { MAX_DIFFICULTY } from '../lib/constants';
import { getAnswerKind } from '../lib/answerChecker';
import CodeBlock from './CodeBlock';
import ChoiceList from './ChoiceList';
import FreeTextAnswer from './FreeTextAnswer';

interface Props {
  problem: Problem;
  answered: boolean;
  selectedChoice: number | null;
  freeText: string;
  isCorrect: boolean | null;
  onSelectChoice: (index: number) => void;
  onChangeFreeText: (text: string) => void;
  onSubmit: () => void;
  onNext: () => void;
}

/** 左カラム。問題文・コード・解答欄・解説をまとめて表示する。 */
export default function ProblemPanel(props: Props) {
  const { problem, answered, selectedChoice, freeText, isCorrect } = props;
  const kind = getAnswerKind(problem);
  // 解答ボタンを押せる条件（選択済み、または記述欄が空でない）。
  const canSubmit =
    kind === 'choice' ? selectedChoice !== null : freeText.trim() !== '';

  return (
    <section className={styles.panel} aria-label="出題">
      <header className={styles.head}>
        <div className={styles.meta}>
          <span className={styles.category}>{problem.category}</span>
          <span className={styles.difficulty}>
            難易度 {problem.difficulty} / {MAX_DIFFICULTY}
          </span>
          <span className={styles.id}>No. {problem.id}</span>
        </div>
        <h2 className={styles.title}>{problem.title}</h2>
      </header>

      <CodeBlock code={problem.code} />

      <p className={styles.question}>{problem.questionText}</p>

      {kind === 'choice' && problem.choices ? (
        <ChoiceList
          choices={problem.choices}
          selectedIndex={selectedChoice}
          correctIndex={problem.correctIndex}
          answered={answered}
          onSelect={props.onSelectChoice}
        />
      ) : (
        <FreeTextAnswer
          value={freeText}
          answered={answered}
          isCorrect={isCorrect}
          expectedAnswer={problem.expectedAnswer}
          onChange={props.onChangeFreeText}
          onSubmit={props.onSubmit}
        />
      )}

      <div className={styles.actions}>
        {!answered ? (
          <button
            type="button"
            className={styles.primary}
            onClick={props.onSubmit}
            disabled={!canSubmit}
          >
            解答する
          </button>
        ) : (
          <p className={isCorrect ? styles.correctMsg : styles.wrongMsg}>
            {isCorrect ? '正解' : '不正解'}
          </p>
        )}
        <button type="button" className={styles.secondary} onClick={props.onNext}>
          次の問題
        </button>
      </div>

      {/* 解答後にだけ解説を展開する。 */}
      {answered && (
        <div className={styles.explanation}>
          <h3 className={styles.explanationHead}>解説</h3>
          <p className={styles.explanationBody}>{problem.explanation}</p>
        </div>
      )}
    </section>
  );
}

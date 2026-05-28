import styles from './FreeTextAnswer.module.css';

interface Props {
  value: string;
  answered: boolean;
  isCorrect: boolean | null;
  expectedAnswer?: string;
  onChange: (text: string) => void;
  onSubmit: () => void;
}

/** 記述解答の入力欄。Enter キーでも解答を確定できる。 */
export default function FreeTextAnswer({
  value,
  answered,
  isCorrect,
  expectedAnswer,
  onChange,
  onSubmit,
}: Props) {
  return (
    <div className={styles.wrap}>
      <input
        type="text"
        className={styles.input}
        value={value}
        disabled={answered}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !answered) onSubmit();
        }}
        placeholder="解答を入力"
        aria-label="解答"
      />
      {/* 不正解のときだけ正解を提示する。 */}
      {answered && isCorrect === false && expectedAnswer !== undefined && (
        <p className={styles.expected}>
          正解: <strong>{expectedAnswer}</strong>
        </p>
      )}
    </div>
  );
}

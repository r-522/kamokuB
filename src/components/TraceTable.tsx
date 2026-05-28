import styles from './TraceTable.module.css';
import type { Problem, LearnerTrace, TraceResult, CellResult } from '../lib/types';
import { resolveColumns } from '../lib/problemLoader';

interface Props {
  problem: Problem;
  trace: LearnerTrace;
  result: TraceResult | null;
  onCellChange: (row: number, column: string, value: string) => void;
  onLineChange: (row: number, value: string) => void;
  onCheck: () => void;
  onReset: () => void;
}

// セルの採点状態に応じた CSS クラスを返す。
function cellClass(cell: CellResult | undefined): string {
  if (!cell) return styles.cell;
  switch (cell.status) {
    case 'correct':
      return `${styles.cell} ${styles.correct}`;
    case 'wrong':
      return `${styles.cell} ${styles.wrong}`;
    case 'missing':
      return `${styles.cell} ${styles.missing}`;
    default:
      return styles.cell;
  }
}

/** 右ペイン下部。問題のコードに登場する変数を列に、ステップを行にした採点付きトレース表。 */
export default function TraceTable({
  problem,
  trace,
  result,
  onCellChange,
  onLineChange,
  onCheck,
  onReset,
}: Props) {
  const answer = problem.traceAnswer;
  // 正解トレースが無い問題は自動採点できないため、その旨を表示する。
  if (!answer) {
    return (
      <section className={styles.pane} aria-label="トレース表">
        <h2 className={styles.heading}>トレース表</h2>
        <p className={styles.note}>この問題はトレース採点に対応していません。</p>
      </section>
    );
  }

  const columns = resolveColumns(problem);

  return (
    <section className={styles.pane} aria-label="トレース表">
      <h2 className={styles.heading}>トレース表</h2>
      <p className={styles.hint}>
        各ステップで実行した行番号と変数の値を埋めます。ループは1反復を1行とし、実行行にはループ本体の先頭行を、値欄にはその反復を終えた時点の値を書きます。配列は{' '}
        <code>{'{1, 2, 3}'}</code>、未定義は <code>未定義</code> と入力します。
      </p>

      <div className={styles.scroll}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ステップ</th>
              <th>実行行</th>
              {columns.map((col) => (
                <th key={col} className={styles.varHead}>
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {answer.steps.map((step, row) => {
              const rowResult = result?.rows[row];
              const learnerRow = trace[row] ?? { line: '', values: {} };
              const lineWrong = rowResult ? !rowResult.lineCorrect : false;
              return (
                <tr key={step.step}>
                  <td className={styles.stepCol}>{step.step}</td>
                  <td className={lineWrong ? `${styles.cell} ${styles.wrong}` : styles.cell}>
                    <input
                      className={styles.input}
                      inputMode="numeric"
                      value={learnerRow.line}
                      onChange={(e) => onLineChange(row, e.target.value)}
                      aria-label={`ステップ${step.step}の実行行`}
                    />
                    {lineWrong && <span className={styles.expected}>{step.line}</span>}
                  </td>
                  {columns.map((col) => {
                    const cr = rowResult?.cells[col];
                    const showExpected =
                      cr && (cr.status === 'wrong' || cr.status === 'missing');
                    return (
                      <td key={col} className={cellClass(cr)}>
                        <input
                          className={styles.input}
                          value={learnerRow.values[col] ?? ''}
                          onChange={(e) => onCellChange(row, col, e.target.value)}
                          aria-label={`ステップ${step.step}の${col}`}
                        />
                        {showExpected && (
                          <span className={styles.expected}>{cr.expectedDisplay}</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={onCheck}>
          答え合わせ
        </button>
        <button type="button" className={styles.secondary} onClick={onReset}>
          クリア
        </button>
        {result && (
          <span className={styles.score}>
            {result.correctCells} / {result.totalExpectedCells} 正解
            {result.allCorrect ? '（全て正解）' : ''}
          </span>
        )}
      </div>
    </section>
  );
}

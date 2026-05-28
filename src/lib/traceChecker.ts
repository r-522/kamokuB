/*
 * 学習者が入力したトレース表を、正解トレースと突き合わせて採点する。
 */
import type {
  TraceAnswer,
  LearnerTrace,
  TraceResult,
  RowResult,
  CellResult,
} from './types';
import { parseCell, valuesEqual, formatValue } from './valueNormalize';

/**
 * 学習者トレースを正解トレースと比較し、セル単位の結果を返す。
 * - 正解側に値があるセルだけを採点対象（totalExpectedCells）に数える。
 * - 値が変化しないため正解側で省略した列は採点対象外（none / extra）とする。
 */
export function checkTrace(
  expected: TraceAnswer,
  learner: LearnerTrace,
): TraceResult {
  const rows: RowResult[] = [];
  let correctCells = 0;
  let totalExpectedCells = 0;

  expected.steps.forEach((step, rowIndex) => {
    const learnerRow = learner[rowIndex] ?? { line: '', values: {} };
    const cells: Record<string, CellResult> = {};

    for (const column of expected.columns) {
      const expectedValue = step.values[column]; // 無ければ undefined＝このステップでは対象外
      const parsed = parseCell(learnerRow.values[column] ?? '');

      if (expectedValue === undefined) {
        // 正解側に値が無い列。入力があれば参考(extra)、無ければ対象外(none)。
        cells[column] = parsed === null ? { status: 'none' } : { status: 'extra' };
        continue;
      }

      totalExpectedCells++;
      if (parsed === null) {
        cells[column] = {
          status: 'missing',
          expectedDisplay: formatValue(expectedValue),
        };
      } else if (valuesEqual(parsed, expectedValue)) {
        cells[column] = { status: 'correct' };
        correctCells++;
      } else {
        cells[column] = {
          status: 'wrong',
          expectedDisplay: formatValue(expectedValue),
        };
      }
    }

    // 実行行は番号（整数）として比較する。
    const lineParsed = parseCell(learnerRow.line);
    const lineCorrect =
      lineParsed !== null &&
      lineParsed.kind === 'number' &&
      lineParsed.value === step.line;

    rows.push({ step: step.step, lineCorrect, cells });
  });

  const allCorrect =
    correctCells === totalExpectedCells && rows.every((r) => r.lineCorrect);

  return { rows, allCorrect, correctCells, totalExpectedCells };
}

import styles from './ReferencePane.module.css';
import type { Problem, ReferenceDoc } from '../lib/types';
import CheatSheet from './CheatSheet';

interface Props {
  problem: Problem;
  references: ReferenceDoc[];
}

// 現在の問題に対応する解説を選ぶ。reference id が一致するものを優先し、無ければ同カテゴリ。
function pickReference(
  problem: Problem,
  references: ReferenceDoc[],
): ReferenceDoc | null {
  if (problem.reference) {
    const byId = references.find((r) => r.id === problem.reference);
    if (byId) return byId;
  }
  return references.find((r) => r.category === problem.category) ?? null;
}

/** 右ペイン上部。問題に関連する構文解説と、常設の早見表を表示する。 */
export default function ReferencePane({ problem, references }: Props) {
  const ref = pickReference(problem, references);
  return (
    <section className={styles.pane} aria-label="解説・資料">
      <h2 className={styles.heading}>解説・資料</h2>
      {ref ? (
        // 解説は first-party の Markdown をビルド時に HTML 化したもの。
        <article
          className={styles.doc}
          dangerouslySetInnerHTML={{ __html: ref.html }}
        />
      ) : (
        <p className={styles.empty}>この問題に対応する解説はまだありません。</p>
      )}
      <CheatSheet />
    </section>
  );
}

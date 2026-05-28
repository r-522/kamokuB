import styles from './CodeBlock.module.css';

interface Props {
  /** 擬似言語のソース（改行区切り）。 */
  code: string;
  /** ハイライトしたい行番号（1始まり）。任意。 */
  highlightLine?: number | null;
}

/**
 * 擬似言語のソースを、1始まりの行番号付きで等幅表示する。
 * トレース表の「実行行」と番号を一致させるため、空行・注釈行も1行として数える。
 */
export default function CodeBlock({ code, highlightLine = null }: Props) {
  const lines = code.split('\n');
  return (
    <pre className={styles.block} aria-label="擬似言語コード">
      <ol className={styles.lines}>
        {lines.map((line, index) => {
          const lineNo = index + 1;
          const active = highlightLine === lineNo;
          return (
            <li key={lineNo} className={active ? styles.activeLine : styles.line}>
              <span className={styles.lineNo} aria-hidden="true">
                {lineNo}
              </span>
              {/* 空行でも高さを保つため、空のときは不可視スペースを置く。 */}
              <code className={styles.code}>{line === '' ? ' ' : line}</code>
            </li>
          );
        })}
      </ol>
    </pre>
  );
}

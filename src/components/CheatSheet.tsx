import styles from './CheatSheet.module.css';

interface Row {
  form: string;
  desc: string;
}

// 擬似言語の記述形式（IPA の仕様に準拠）。
const NOTATION: Row[] = [
  { form: '○型: 名前(型: 引数, …)', desc: '関数（戻り値あり）の宣言' },
  { form: '○名前(型: 引数, …)', desc: '手続（戻り値なし）の宣言' },
  { form: '型: 変数', desc: '変数の宣言' },
  { form: '変数 ← 式', desc: '代入（箱に値を入れる）' },
  { form: '/* 注釈 */ , // 注釈', desc: '注釈' },
  { form: 'if (条件) … elseif (条件) … else … endif', desc: '選択（分岐）' },
  { form: 'while (条件) … endwhile', desc: '前判定の繰返し' },
  { form: 'do … while (条件)', desc: '後判定の繰返し（最低1回実行）' },
  { form: 'for (i を 1 から n まで 1 ずつ増やす) … endfor', desc: '繰返し（増分指定）' },
  { form: 'a[i]', desc: '配列の要素（要素番号は 1 から）' },
  { form: '{1, 2, 3}', desc: '配列の値（2次元は {{1,2},{3,4}}）' },
];

// 演算子。
const OPERATORS: Row[] = [
  { form: '+　-　×　÷　%', desc: '加減乗除と剰余（% は余り）' },
  { form: '>　<　≧　≦　=　≠', desc: '比較' },
  { form: 'and　or　not', desc: '論理積・論理和・否定' },
];

/** 右ペイン下部に常設する、擬似言語仕様の早見表。 */
export default function CheatSheet() {
  return (
    <section className={styles.sheet} aria-label="擬似言語 早見表">
      <h3 className={styles.heading}>擬似言語 早見表</h3>

      <table className={styles.table}>
        <thead>
          <tr>
            <th>記述形式</th>
            <th>意味</th>
          </tr>
        </thead>
        <tbody>
          {NOTATION.map((row) => (
            <tr key={row.form}>
              <td className={styles.formCell}>{row.form}</td>
              <td>{row.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h4 className={styles.subheading}>演算子</h4>
      <table className={styles.table}>
        <tbody>
          {OPERATORS.map((row) => (
            <tr key={row.form}>
              <td className={styles.formCell}>{row.form}</td>
              <td>{row.desc}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p className={styles.note}>
        論理型の値は <code>true</code> / <code>false</code>。値が入っていない状態は{' '}
        <code>未定義</code> と表します。
      </p>
    </section>
  );
}

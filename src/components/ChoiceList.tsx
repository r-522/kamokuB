import styles from './ChoiceList.module.css';
import type { Choice } from '../lib/types';

interface Props {
  choices: Choice[];
  selectedIndex: number | null;
  correctIndex?: number;
  answered: boolean;
  onSelect: (index: number) => void;
}

// 丸数字の選択肢マーカー（①②③…）を作る。
function marker(index: number): string {
  return String.fromCharCode(0x2460 + index);
}

/** 多肢選択。解答後は、正解の選択肢と（外したときは）自分の誤答を色で示す。 */
export default function ChoiceList({
  choices,
  selectedIndex,
  correctIndex,
  answered,
  onSelect,
}: Props) {
  return (
    <ul className={styles.list}>
      {choices.map((choice, index) => {
        const selected = selectedIndex === index;
        // 解答前は選択状態のみ、解答後は正誤を反映する。
        let cls = styles.choice;
        if (answered) {
          if (index === correctIndex) cls = styles.correct;
          else if (selected) cls = styles.wrong;
        } else if (selected) {
          cls = styles.selected;
        }
        return (
          <li key={index}>
            <button
              type="button"
              className={cls}
              onClick={() => onSelect(index)}
              disabled={answered}
              aria-pressed={selected}
            >
              <span className={styles.marker} aria-hidden="true">
                {marker(index)}
              </span>
              <span>{choice.text}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

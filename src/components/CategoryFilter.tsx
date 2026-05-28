import styles from './CategoryFilter.module.css';
import type { CategoryFilter as CategoryFilterValue } from '../lib/studyState';
import type { StudyMode } from '../lib/constants';
import { CATEGORIES, ALL_CATEGORIES, STUDY_MODES } from '../lib/constants';

interface Props {
  mode: StudyMode;
  category: CategoryFilterValue;
  onModeChange: (mode: StudyMode) => void;
  onCategoryChange: (category: CategoryFilterValue) => void;
}

const MODE_LABEL: Record<StudyMode, string> = {
  random: 'ランダム',
  sequential: '順番',
};

/** 出題モード（ランダム/順番）と分野（カテゴリ）の絞り込みコントロール。 */
export default function CategoryFilter({
  mode,
  category,
  onModeChange,
  onCategoryChange,
}: Props) {
  return (
    <div className={styles.bar}>
      <div className={styles.group}>
        <span className={styles.label}>出題</span>
        {STUDY_MODES.map((m) => (
          <button
            key={m}
            type="button"
            className={m === mode ? styles.activeChip : styles.chip}
            onClick={() => onModeChange(m)}
            aria-pressed={m === mode}
          >
            {MODE_LABEL[m]}
          </button>
        ))}
      </div>

      <div className={styles.group}>
        <label className={styles.label} htmlFor="category-select">
          分野
        </label>
        <select
          id="category-select"
          className={styles.select}
          value={category}
          onChange={(e) => onCategoryChange(e.target.value as CategoryFilterValue)}
        >
          <option value={ALL_CATEGORIES}>すべて</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

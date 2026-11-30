import { Icon } from "./Icon";
import styles from "./SearchField.module.css";

interface SearchFieldProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  label?: string;
  onFocus?: () => void;
}

/** Figma "SearchField": 36px pill input with a leading search icon. */
export function SearchField({ value, onChange, placeholder = "Search", autoFocus, label = "Search", onFocus }: SearchFieldProps) {
  return (
    <label className={styles.field}>
      <Icon name="search" size={16} className={styles.icon} />
      <input
        className={styles.input}
        type="search"
        value={value}
        placeholder={placeholder}
        aria-label={label}
        autoFocus={autoFocus}
        onFocus={onFocus}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}

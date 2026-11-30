import type { User } from "../data/types";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";
import styles from "./SearchResultRow.module.css";

interface SearchResultRowProps {
  user: User;
  subtitle: string;
  onOpen: () => void;
  /** Present for recent searches; removes the entry. */
  onRemove?: () => void;
}

/** Figma "SearchResultRow": avatar, username + subtitle, optional dismiss. */
export function SearchResultRow({ user, subtitle, onOpen, onRemove }: SearchResultRowProps) {
  return (
    <li className={styles.row}>
      <button type="button" className={styles.main} onClick={onOpen}>
        <Avatar photo={user.photo} size="m" />
        <span className={styles.text}>
          <span className={styles.name}>{user.handle}</span>
          <span className={styles.subtitle}>{subtitle}</span>
        </span>
      </button>
      {onRemove && (
        <button type="button" className={styles.remove} onClick={onRemove} aria-label={`Remove ${user.handle} from recent searches`}>
          <Icon name="x" size={20} />
        </button>
      )}
    </li>
  );
}

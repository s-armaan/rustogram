import type { User } from "../data/types";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import styles from "./SuggestionRow.module.css";

interface SuggestionRowProps {
  user: User;
  subtitle: string;
  following: boolean;
  onToggleFollow: () => void;
}

/** Figma "SuggestionRow": avatar, two-line text, Follow text button. */
export function SuggestionRow({ user, subtitle, following, onToggleFollow }: SuggestionRowProps) {
  return (
    <li className={styles.row}>
      <Avatar photo={user.photo} size="s" />
      <div className={styles.text}>
        <span className={styles.name}>{user.handle}</span>
        <span className={styles.subtitle}>{subtitle}</span>
      </div>
      <Button variant="text" onClick={onToggleFollow} aria-pressed={following}>
        {following ? "Following" : "Follow"}
      </Button>
    </li>
  );
}

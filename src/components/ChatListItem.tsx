import type { Chat, User } from "../data/types";
import { Avatar } from "./Avatar";
import styles from "./ChatListItem.module.css";

interface ChatListItemProps {
  chat: Chat;
  user: User;
  selected: boolean;
  onSelect: () => void;
}

/** Figma "ChatListItem": State = Default / Selected / Unread. */
export function ChatListItem({ chat, user, selected, onSelect }: ChatListItemProps) {
  return (
    <button
      type="button"
      className={`${styles.item} ${selected ? styles.selected : ""} ${chat.unread ? styles.unread : ""}`}
      aria-current={selected ? "true" : undefined}
      onClick={onSelect}
    >
      <Avatar photo={user.photo} size="m" />
      <span className={styles.text}>
        <span className={styles.name}>{user.handle}</span>
        <span className={styles.preview}>{chat.preview}</span>
      </span>
      {chat.unread && <span className={styles.dot} aria-label="Unread" />}
    </button>
  );
}

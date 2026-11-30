import type { AppNotification, User } from "../data/types";
import { photoBackground } from "../lib/format";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import styles from "./NotificationItem.module.css";

interface NotificationItemProps {
  item: AppNotification;
  user: User;
  following: boolean;
  onToggleFollow: () => void;
}

/** Figma "NotificationItem": Right = Thumbnail / Follow / Following. */
export function NotificationItem({ item, user, following, onToggleFollow }: NotificationItemProps) {
  return (
    <li className={styles.row}>
      <Avatar photo={user.photo} size="m" />
      <p className={styles.text}>
        <strong>{item.who}</strong> {item.action} <span className={styles.time}>{item.time}</span>
      </p>
      {item.kind === "thumb" && item.thumb ? (
        <span className={styles.thumb} style={{ background: photoBackground(item.thumb) }} role="img" aria-label="Post preview" />
      ) : (
        <Button variant={item.kind === "follow" && !following ? "primary" : "secondary"} onClick={onToggleFollow}>
          {following ? "Following" : "Follow"}
        </Button>
      )}
    </li>
  );
}

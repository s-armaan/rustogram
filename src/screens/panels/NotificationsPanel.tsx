import { NOTIFICATIONS, USERS } from "../../data/mock";
import type { AppNotification } from "../../data/types";
import { NotificationItem } from "../../components/NotificationItem";
import { useApp } from "../../state/store";
import styles from "./Panel.module.css";

const SECTIONS: AppNotification["section"][] = ["Today", "This week", "Earlier"];

/** Figma "Notifications" flyout: grouped by Today / This week / Earlier. */
export function NotificationsPanel() {
  const { state, dispatch } = useApp();
  return (
    <aside className={styles.panel} aria-label="Notifications">
      <h2 className={styles.title}>Notifications</h2>
      {SECTIONS.map((section) => (
        <section key={section}>
          <h3 className={styles.groupTitle}>{section}</h3>
          <ul>
            {NOTIFICATIONS.filter((n) => n.section === section).map((n) => (
              <NotificationItem
                key={n.id}
                item={n}
                user={USERS[n.userId]}
                following={!!state.following[n.userId]}
                onToggleFollow={() => dispatch({ type: "follow", id: n.userId })}
              />
            ))}
          </ul>
        </section>
      ))}
    </aside>
  );
}

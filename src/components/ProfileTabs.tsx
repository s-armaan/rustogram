import { Icon, type IconName } from "./Icon";
import styles from "./ProfileTabs.module.css";

export type ProfileTab = "posts" | "reels" | "saved" | "tagged";

const TABS: Array<{ id: ProfileTab; label: string; icon: IconName }> = [
  { id: "posts", label: "Posts", icon: "grid" },
  { id: "reels", label: "Reels", icon: "reels" },
  { id: "saved", label: "Saved", icon: "bookmark" },
  { id: "tagged", label: "Tagged", icon: "user" },
];

/** Figma "ProfileTab": State = Default / Active (1px top border). */
export function ProfileTabs({ active, onChange }: { active: ProfileTab; onChange: (tab: ProfileTab) => void }) {
  return (
    <div className={styles.tabs} role="tablist" aria-label="Profile sections">
      {TABS.map((t) => (
        <button
          key={t.id}
          type="button"
          role="tab"
          aria-selected={active === t.id}
          className={`${styles.tab} ${active === t.id ? styles.active : ""}`}
          onClick={() => onChange(t.id)}
        >
          <Icon name={t.icon} size={14} strokeWidth={1.5} />
          {t.label}
        </button>
      ))}
    </div>
  );
}

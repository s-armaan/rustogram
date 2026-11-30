import type { PhotoKey } from "../data/types";
import { Avatar } from "./Avatar";
import styles from "./StoryItem.module.css";

interface StoryItemProps {
  photo: PhotoKey;
  name: string;
  seen: boolean;
  onClick: () => void;
}

/** Figma "StoryItem": State = Unseen / Seen. 80px wide, 56px avatar + 2px ring, truncated name. */
export function StoryItem({ photo, name, seen, onClick }: StoryItemProps) {
  return (
    <button type="button" className={styles.item} onClick={onClick} aria-label={`View ${name}'s story${seen ? "" : " (new)"}`}>
      <Avatar photo={photo} size="l" ring={seen ? "seen" : "unseen"} />
      <span className={styles.name}>{name}</span>
    </button>
  );
}

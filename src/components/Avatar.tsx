import type { PhotoKey } from "../data/types";
import { photoBackground } from "../lib/format";
import styles from "./Avatar.module.css";

/** Figma sizes: XS 24, S 32, M 44, L 56, XL 96, XXL 150 (ring variants add 8px). */
const AVATAR_SIZES = { xs: 24, s: 32, m: 44, l: 56, xl: 96, xxl: 150 } as const;

interface AvatarProps {
  photo: PhotoKey;
  size?: keyof typeof AVATAR_SIZES;
  ring?: "none" | "unseen" | "seen";
}

export function Avatar({ photo, size = "m", ring = "none" }: AvatarProps) {
  const px = AVATAR_SIZES[size];
  return (
    <span className={`${styles.root} ${ring === "unseen" ? styles.unseen : ring === "seen" ? styles.seen : ""}`}>
      <span className={styles.gap}>
        <span className={styles.photo} style={{ width: px, height: px, background: photoBackground(photo) }} />
      </span>
    </span>
  );
}

import type { Media, TileType } from "../data/types";
import { formatCount, mediaBackground } from "../lib/format";
import { Icon } from "./Icon";
import styles from "./GridTile.module.css";

interface GridTileProps {
  media: Media;
  type: TileType;
  likes: number;
  comments: number;
  label: string;
  onClick?: () => void;
  /** "large" spans 2x2 cells in the Explore grid. */
  size?: "large";
}

/** Figma "GridTile": Type = Photo / Video / Carousel, State = Default / Hover (counts overlay). */
export function GridTile({ media, type, likes, comments, label, onClick, size }: GridTileProps) {
  return (
    <button type="button" className={`${styles.tile} ${size === "large" ? styles.large : ""}`} style={{ background: mediaBackground(media) }} onClick={onClick} aria-label={label}>
      {type === "video" && <Icon name="play" size={20} className={`${styles.badge} ${styles.filled}`} />}
      {type === "carousel" && <Icon name="layers" size={20} className={styles.badge} />}
      <span className={styles.overlay}>
        <span className={styles.stat}>
          <Icon name="heart" size={20} />
          {formatCount(likes)}
        </span>
        <span className={styles.stat}>
          <Icon name="message-circle" size={20} />
          {formatCount(comments)}
        </span>
      </span>
    </button>
  );
}

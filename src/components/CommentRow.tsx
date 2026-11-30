import type { Comment, User } from "../data/types";
import { formatLikes } from "../lib/format";
import { Avatar } from "./Avatar";
import { IconButton } from "./IconButton";
import styles from "./CommentRow.module.css";

interface CommentRowProps {
  user: User;
  comment: Pick<Comment, "text" | "time" | "likes">;
  liked?: boolean;
  /** Omit for the post caption, which is shown as the first comment without like / reply controls. */
  onLike?: () => void;
}

/** Figma "CommentRow": avatar, rich text, time / likes / reply meta, small heart. */
export function CommentRow({ user, comment, liked = false, onLike }: CommentRowProps) {
  return (
    <li className={styles.row}>
      <Avatar photo={user.photo} size="s" />
      <div className={styles.text}>
        <p className={styles.comment}>
          <strong>{user.handle}</strong> {comment.text}
        </p>
        <div className={styles.meta}>
          <span>{comment.time}</span>
          {onLike && (
            <>
              <span className={styles.strong}>{formatLikes(comment.likes, liked)}</span>
              <span className={styles.strong}>Reply</span>
            </>
          )}
        </div>
      </div>
      {onLike && (
        <IconButton
          icon={liked ? "heart-filled" : "heart"}
          size={14}
          tone="secondary"
          label={liked ? "Unlike comment" : "Like comment"}
          pressed={liked}
          iconClassName={liked ? styles.liked : undefined}
          className={styles.heart}
          onClick={onLike}
        />
      )}
    </li>
  );
}

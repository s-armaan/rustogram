import type { Post, User } from "../data/types";
import { formatLikes, mediaBackground } from "../lib/format";
import { Avatar } from "./Avatar";
import { Icon } from "./Icon";
import { IconButton } from "./IconButton";
import styles from "./PostCard.module.css";

interface PostCardProps {
  post: Post;
  user: User;
  liked: boolean;
  saved: boolean;
  onLike: () => void;
  onSave: () => void;
  onOpen: () => void;
}

/** Figma "PostCard": Liked = Off / On. Double-click the media to like. */
export function PostCard({ post, user, liked, saved, onLike, onSave, onOpen }: PostCardProps) {
  return (
    <article className={styles.card}>
      <header className={styles.header}>
        <Avatar photo={user.photo} size="s" ring="unseen" />
        <div className={styles.meta}>
          <span className={styles.user}>{user.handle}</span>
          <span className={styles.dot}>·</span>
          <span className={styles.time}>{post.time}</span>
        </div>
        <IconButton icon="more-horizontal" label="More options" className={styles.hoverable} />
      </header>

      <div
        className={styles.media}
        style={{ background: mediaBackground(post.media) }}
        role="img"
        aria-label={`Photo by ${user.handle}`}
        onDoubleClick={() => {
          if (!liked) onLike();
        }}
      />

      <div className={styles.actions}>
        <IconButton
          icon={liked ? "heart-filled" : "heart"}
          label={liked ? "Unlike" : "Like"}
          pressed={liked}
          iconClassName={liked ? styles.liked : undefined}
          className={styles.hoverable}
          onClick={onLike}
        />
        <IconButton icon="message-circle" label="Comment" className={styles.hoverable} onClick={onOpen} />
        <IconButton icon="send" label="Share" className={styles.hoverable} />
        <span className={styles.spacer} />
        <IconButton icon={saved ? "bookmark-filled" : "bookmark"} label={saved ? "Remove from saved" : "Save"} pressed={saved} className={styles.hoverable} onClick={onSave} />
      </div>

      <div className={styles.body}>
        <p className={styles.likes}>{formatLikes(post.likes, liked)}</p>
        <p className={styles.caption}>
          <strong>{user.handle}</strong> {post.caption}
        </p>
        <button type="button" className={styles.link} onClick={onOpen}>
          View all {post.comments.toLocaleString("en-US")} comments
        </button>
        <button type="button" className={styles.addComment} onClick={onOpen}>
          <span>Add a comment…</span>
          <Icon name="smile" size={16} />
        </button>
      </div>
    </article>
  );
}

import { useState } from "react";
import { COMMENTS, EXPLORE_POSTS, ME_ID, USERS } from "../../data/mock";
import type { Comment } from "../../data/types";
import { Avatar } from "../../components/Avatar";
import { CommentRow } from "../../components/CommentRow";
import { Icon } from "../../components/Icon";
import { IconButton } from "../../components/IconButton";
import { Modal } from "../../components/Modal";
import { formatLikes, mediaBackground } from "../../lib/format";
import { allPosts, toggle, useApp } from "../../state/store";
import styles from "./PostDetailModal.module.css";

/** Figma "Post Detail" modal: media on the left, comments + actions on the right. */
export function PostDetailModal({ postId }: { postId: string }) {
  const { state, dispatch } = useApp();
  const post = [...allPosts(state), ...EXPLORE_POSTS].find((p) => p.id === postId);
  const [extra, setExtra] = useState<Comment[]>([]);
  const [likedComments, setLikedComments] = useState<Record<string, boolean>>({});
  const [draft, setDraft] = useState("");

  const close = () => dispatch({ type: "overlay", overlay: null });
  if (!post) return null;
  const author = USERS[post.userId];
  const liked = !!state.likes[post.id];
  const saved = !!state.saved[post.id];

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    setExtra((c) => [...c, { id: `local-${c.length}`, userId: ME_ID, text, time: "now", likes: 0 }]);
    setDraft("");
  };

  return (
    <Modal onClose={close} width={1120} height={760} label={`Post by ${author.handle}`}>
      <div className={styles.media} style={{ background: mediaBackground(post.media) }} role="img" aria-label={`Photo by ${author.handle}`} />
      <div className={styles.details}>
        <header className={styles.header}>
          <Avatar photo={author.photo} size="s" ring="unseen" />
          <span className={styles.handle}>{author.handle}</span>
          <span className={styles.dot}>·</span>
          <button type="button" className={styles.follow} onClick={() => dispatch({ type: "follow", id: post.userId })}>
            {state.following[post.userId] ? "Following" : "Follow"}
          </button>
          <span className={styles.spacer} />
          <IconButton icon="more-horizontal" label="More options" />
        </header>

        <ul className={styles.comments}>
          <CommentRow user={author} comment={{ text: post.caption, time: post.time, likes: 0 }} />
          {[...COMMENTS, ...extra].map((c) => (
            <CommentRow key={c.id} user={USERS[c.userId]} comment={c} liked={!!likedComments[c.id]} onLike={() => setLikedComments((m) => toggle(m, c.id))} />
          ))}
        </ul>

        <footer className={styles.footer}>
          <div className={styles.actions}>
            <IconButton icon={liked ? "heart-filled" : "heart"} label={liked ? "Unlike" : "Like"} pressed={liked} iconClassName={liked ? styles.liked : undefined} onClick={() => dispatch({ type: "like", id: post.id })} />
            <IconButton icon="message-circle" label="Comment" />
            <IconButton icon="send" label="Share" />
            <span className={styles.spacer} />
            <IconButton icon={saved ? "bookmark-filled" : "bookmark"} label={saved ? "Remove from saved" : "Save"} pressed={saved} onClick={() => dispatch({ type: "save", id: post.id })} />
          </div>
          <div className={styles.meta}>
            <p className={styles.likes}>{formatLikes(post.likes, liked)}</p>
            <p className={styles.posted}>{post.time} ago</p>
          </div>
          <form
            className={styles.add}
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <Icon name="smile" />
            <input className={styles.input} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a comment…" aria-label="Add a comment" />
            <button type="submit" className={styles.post} disabled={!draft.trim()}>
              Post
            </button>
          </form>
        </footer>
      </div>
    </Modal>
  );
}

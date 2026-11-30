import { useEffect, useState } from "react";
import { STORIES, USERS } from "../../data/mock";
import type { StorySet } from "../../data/types";
import { Avatar } from "../../components/Avatar";
import { Icon } from "../../components/Icon";
import { IconButton } from "../../components/IconButton";
import { LogoMark } from "../../components/LogoMark";
import { photoBackground } from "../../lib/format";
import { isTextEntry, useWindowKeydown } from "../../lib/hooks";
import { useApp } from "../../state/store";
import styles from "./StoryViewer.module.css";

const FRAME_MS = 5000;

/**
 * Figma "Story Viewer" (dark): progress segments, header, reply bar, prev/next arrows and dimmed
 * neighbour cards. Frames auto-advance (CSS animation); hover pauses; ArrowLeft/Right and Esc work.
 * Render with `key={userId}` so the frame index resets when moving between people.
 */
export function StoryViewer({ userId }: { userId: string }) {
  const { dispatch } = useApp();
  const index = STORIES.findIndex((s) => s.userId === userId);
  const set = STORIES[index];
  const prevSet = STORIES[index - 1];
  const nextSet = STORIES[index + 1];
  const [frame, setFrame] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reply, setReply] = useState("");
  const [liked, setLiked] = useState(false);

  const openUser = (id: string) => dispatch({ type: "overlay", overlay: { type: "story", userId: id } });
  const close = () => dispatch({ type: "overlay", overlay: null });

  useEffect(() => {
    if (set) dispatch({ type: "seeStory", userId });
  }, [dispatch, set, userId]);

  const next = () => {
    if (!set) return;
    if (frame < set.frames.length - 1) setFrame(frame + 1);
    else if (nextSet) openUser(nextSet.userId);
    else close();
  };
  const prev = () => {
    if (frame > 0) setFrame(frame - 1);
    else if (prevSet) openUser(prevSet.userId);
  };

  useWindowKeydown((e) => {
    if (isTextEntry(e.target)) return;
    if (e.key === "ArrowRight") next();
    if (e.key === "ArrowLeft") prev();
  });

  if (!set) return null;
  const user = USERS[userId];

  const neighbor = (s: StorySet | undefined) =>
    s ? (
      <button type="button" className={styles.neighbor} style={{ background: photoBackground(s.frames[0]) }} onClick={() => openUser(s.userId)} aria-label={`Open ${USERS[s.userId].handle}'s story`}>
        <Avatar photo={USERS[s.userId].photo} size="m" ring="unseen" />
        <span className={styles.neighborName}>{USERS[s.userId].handle}</span>
      </button>
    ) : (
      <span className={`${styles.neighbor} ${styles.empty}`} />
    );

  return (
    <div className={styles.viewer} data-theme="dark" role="dialog" aria-modal="true" aria-label={`${user.handle}'s story`}>
      <div className={styles.brand}>
        <LogoMark size={24} />
        <span className={styles.wordmark}>Rustogram</span>
      </div>
      <IconButton icon="x" size={28} label="Close stories" className={styles.close} onClick={close} />

      {neighbor(prevSet)}
      <button type="button" className={styles.arrow} onClick={prev} aria-label="Previous" disabled={!prevSet && frame === 0}>
        <Icon name="chevron-left" />
      </button>

      <div className={styles.card} style={{ background: photoBackground(set.frames[frame]) }} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
        <div className={styles.scrimTop} />
        <div className={styles.header}>
          <div className={styles.progress} aria-hidden="true">
            {set.frames.map((_, i) => (
              <span key={i} className={styles.segment}>
                {i < frame && <span className={styles.full} />}
                {i === frame && <span className={styles.fill} style={{ animationDuration: `${FRAME_MS}ms`, animationPlayState: paused ? "paused" : "running" }} onAnimationEnd={next} />}
              </span>
            ))}
          </div>
          <div className={styles.userRow}>
            <Avatar photo={user.photo} size="xs" />
            <span className={styles.handle}>{user.handle}</span>
            <span className={styles.time}>3h</span>
            <span className={styles.spacer} />
            <IconButton icon="volume-2" size={20} tone="inherit" label="Sound" />
            <IconButton icon="more-horizontal" size={20} tone="inherit" label="More options" />
          </div>
        </div>
        <form
          className={styles.reply}
          onSubmit={(e) => {
            e.preventDefault();
            if (!reply.trim()) return;
            dispatch({ type: "toast", message: `Reply sent to ${user.handle}.` });
            setReply("");
          }}
        >
          <input className={styles.input} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Send message" aria-label="Reply to story" onFocus={() => setPaused(true)} onBlur={() => setPaused(false)} />
          <IconButton icon={liked ? "heart-filled" : "heart"} tone="inherit" label={liked ? "Unlike" : "Like"} pressed={liked} iconClassName={liked ? styles.liked : undefined} onClick={() => setLiked(!liked)} />
          <IconButton icon="send" tone="inherit" label="Send reply" type="submit" />
        </form>
      </div>

      <button type="button" className={styles.arrow} onClick={next} aria-label="Next">
        <Icon name="chevron-right" />
      </button>
      {neighbor(nextSet)}
    </div>
  );
}

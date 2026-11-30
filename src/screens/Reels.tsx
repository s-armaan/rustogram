import { useRef, useState } from "react";
import { REELS, USERS } from "../data/mock";
import { Avatar } from "../components/Avatar";
import { Icon, type IconName } from "../components/Icon";
import { IconButton } from "../components/IconButton";
import { formatCount, photoBackground } from "../lib/format";
import { isTextEntry, useWindowKeydown } from "../lib/hooks";
import { useApp } from "../state/store";
import styles from "./Reels.module.css";

export function Reels() {
  const { state, dispatch } = useApp();
  const [index, setIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const wheelLock = useRef(false);
  const reel = REELS[index];
  const user = USERS[reel.userId];
  const likeKey = `reel:${reel.id}`;
  const liked = !!state.likes[likeKey];
  const following = !!state.following[reel.userId];

  const step = (delta: number) => setIndex((i) => Math.min(REELS.length - 1, Math.max(0, i + delta)));

  useWindowKeydown((e) => {
    if (state.overlay || state.panel || isTextEntry(e.target)) return;
    if (e.key === "ArrowDown") step(1);
    if (e.key === "ArrowUp") step(-1);
  });

  const actions: Array<{ icon: IconName; label: string; count?: string; active?: boolean; onClick?: () => void }> = [
    { icon: liked ? "heart-filled" : "heart", label: liked ? "Unlike" : "Like", count: formatCount(reel.likes + (liked ? 1 : 0)), active: liked, onClick: () => dispatch({ type: "like", id: likeKey }) },
    { icon: "message-circle", label: "Comments", count: formatCount(reel.comments) },
    { icon: "send", label: "Share", count: "Share" },
    { icon: state.saved[likeKey] ? "bookmark-filled" : "bookmark", label: "Save", count: "Save", onClick: () => dispatch({ type: "save", id: likeKey }) },
    { icon: "more-horizontal", label: "More" },
  ];

  return (
    <div
      className={styles.page}
      onWheel={(e) => {
        if (wheelLock.current || Math.abs(e.deltaY) < 20) return;
        wheelLock.current = true;
        step(e.deltaY > 0 ? 1 : -1);
        window.setTimeout(() => (wheelLock.current = false), 450);
      }}
    >
      <div className={styles.reelRow}>
        <div className={styles.video} style={{ background: photoBackground(reel.media) }} role="group" aria-label={`Reel ${index + 1} of ${REELS.length} by ${user.handle}`}>
          <div className={styles.scrimTop} />
          <div className={styles.scrimBottom} />
          <div className={styles.top}>
            <h1 className={styles.title}>Reels</h1>
            <IconButton icon="volume-2" tone="inherit" label={muted ? "Unmute" : "Mute"} pressed={muted} onClick={() => setMuted((m) => !m)} style={{ opacity: muted ? 0.55 : 1 }} />
          </div>
          <div className={styles.bottom}>
            <div className={styles.userRow}>
              <Avatar photo={user.photo} size="xs" />
              <span className={styles.handle}>{user.handle}</span>
              <button type="button" className={styles.follow} onClick={() => dispatch({ type: "follow", id: reel.userId })}>
                {following ? "Following" : "Follow"}
              </button>
            </div>
            <p className={styles.caption}>{reel.caption}</p>
            <p className={styles.audio}>
              <Icon name="music" size={14} /> {reel.audio}
            </p>
          </div>
        </div>
        <div className={styles.actions}>
          {actions.map((a) => (
            <button key={a.label} type="button" className={styles.action} aria-label={a.label} aria-pressed={a.active} onClick={a.onClick}>
              <Icon name={a.icon} size={28} className={a.active ? styles.liked : undefined} />
              {a.count && <span className={styles.count}>{a.count}</span>}
            </button>
          ))}
          <span className={styles.cover} style={{ background: photoBackground(user.photo) }} aria-hidden="true" />
        </div>
      </div>
      <div className={styles.nav}>
        <button type="button" className={styles.navButton} aria-label="Previous reel" disabled={index === 0} onClick={() => step(-1)}>
          <Icon name="chevron-up" />
        </button>
        <button type="button" className={styles.navButton} aria-label="Next reel" disabled={index === REELS.length - 1} onClick={() => step(1)}>
          <Icon name="chevron-down" />
        </button>
      </div>
    </div>
  );
}

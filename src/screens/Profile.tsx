import { useState } from "react";
import { ME, ME_ID } from "../data/mock";
import type { PhotoKey, Post } from "../data/types";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { GridTile } from "../components/GridTile";
import type { IconName } from "../components/Icon";
import { IconButton } from "../components/IconButton";
import { ProfileTabs, type ProfileTab } from "../components/ProfileTabs";
import { StoryItem } from "../components/StoryItem";
import { allPosts, myPosts, useApp } from "../state/store";
import styles from "./Profile.module.css";

const HIGHLIGHTS: Array<{ label: string; photo: PhotoKey }> = [
  { label: "Travel", photo: "ocean" },
  { label: "Design", photo: "dusk" },
  { label: "Rust", photo: "ember" },
  { label: "Food", photo: "peach" },
  { label: "Studio", photo: "forest" },
];

const EMPTY_COPY: Record<ProfileTab, { icon: IconName; title: string; body: string; action?: string }> = {
  posts: { icon: "camera", title: "Share photos", body: "When you share photos, they'll appear on your profile.", action: "Share your first photo" },
  reels: { icon: "reels", title: "Share your first reel", body: "Reels you create will show up here." },
  saved: { icon: "bookmark", title: "Save", body: "Save photos and videos that you want to see again. No one is notified, and only you can see what you've saved." },
  tagged: { icon: "user", title: "Photos of you", body: "When people tag you in photos, they'll appear here." },
};

export function Profile() {
  const { state, dispatch } = useApp();
  const [tab, setTab] = useState<ProfileTab>("posts");
  const empty = state.forced === "empty";

  const mine = myPosts(state);
  let tabPosts: Post[] = [];
  if (!empty) {
    if (tab === "posts") tabPosts = mine;
    else if (tab === "reels") tabPosts = mine.filter((p) => p.type === "video");
    else if (tab === "saved") tabPosts = allPosts(state).filter((p) => state.saved[p.id]);
  }

  const openPost = (id: string) => dispatch({ type: "overlay", overlay: { type: "post", postId: id } });
  const emptyCopy = EMPTY_COPY[tab];

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <header className={styles.header}>
          <div className={styles.avatarWrap}>
            <Avatar photo={ME.photo} size="xxl" />
          </div>
          <div className={styles.info}>
            <div className={styles.nameRow}>
              <h1 className={styles.username}>{state.profile.username}</h1>
              <Button variant="secondary" onClick={() => dispatch({ type: "navigate", route: "settings" })}>
                Edit profile
              </Button>
              <Button variant="secondary" onClick={() => dispatch({ type: "toast", message: "Your archive is empty." })}>
                View archive
              </Button>
              <IconButton icon="settings" label="Settings" onClick={() => dispatch({ type: "navigate", route: "settings" })} />
            </div>
            <ul className={styles.stats}>
              <li>
                <strong>{empty ? 0 : mine.length}</strong> posts
              </li>
              <li>
                <strong>{empty ? 0 : "4,812"}</strong> followers
              </li>
              <li>
                <strong>{empty ? 0 : 391}</strong> following
              </li>
            </ul>
            <div className={styles.bio}>
              <strong>{state.profile.name}</strong>
              <p>{state.profile.bio}</p>
              <a className={styles.link} href={state.profile.website} onClick={(e) => e.preventDefault()}>
                {state.profile.website.replace(/^https?:\/\//, "")}
              </a>
            </div>
          </div>
        </header>

        {!empty && (
          <div className={styles.highlights} role="list" aria-label="Story highlights">
            {HIGHLIGHTS.map((h) => (
              <div role="listitem" key={h.label}>
                <StoryItem photo={h.photo} name={h.label} seen onClick={() => dispatch({ type: "overlay", overlay: { type: "story", userId: ME_ID } })} />
              </div>
            ))}
          </div>
        )}

        <ProfileTabs active={tab} onChange={setTab} />

        {tabPosts.length > 0 ? (
          <div className={styles.grid}>
            {tabPosts.map((p) => (
              <GridTile key={p.id} media={p.media} type={p.type} likes={p.likes} comments={p.comments} label={`Open post: ${p.caption}`} onClick={() => openPost(p.id)} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={emptyCopy.icon}
            title={emptyCopy.title}
            body={emptyCopy.body}
            actionLabel={emptyCopy.action}
            onAction={() => dispatch({ type: "overlay", overlay: { type: "create" } })}
          />
        )}
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { ME, ME_ID, STORIES, SUGGESTIONS, USERS } from "../data/mock";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { PostCard } from "../components/PostCard";
import { Skeleton } from "../components/Skeleton";
import { StoryItem } from "../components/StoryItem";
import { SuggestionRow } from "../components/SuggestionRow";
import { feedPosts, useApp, useOffline } from "../state/store";
import styles from "./Feed.module.css";

let feedLoadedOnce = false;

/** The first visit shows the loading skeleton briefly (stand-in for the real network fetch). */
function useFeedLoading(): boolean {
  const [loading, setLoading] = useState(!feedLoadedOnce);
  useEffect(() => {
    if (!loading) return;
    const id = window.setTimeout(() => {
      feedLoadedOnce = true;
      setLoading(false);
    }, 600);
    return () => window.clearTimeout(id);
  }, [loading]);
  return loading;
}

function FeedSkeleton() {
  return (
    <div className={styles.skeletonFeed} aria-busy="true" aria-label="Loading feed">
      <div className={styles.stories}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className={styles.storySkeleton}>
            <Skeleton width={64} height={64} radius="full" />
            <Skeleton width={56} height={10} />
          </div>
        ))}
      </div>
      <div className={styles.postSkeleton}>
        <div className={styles.postSkeletonHeader}>
          <Skeleton width={40} height={40} radius="full" />
          <div className={styles.skeletonCol}>
            <Skeleton width={120} height={12} />
            <Skeleton width={80} height={10} />
          </div>
        </div>
        <Skeleton width="100%" height={470} style={{ aspectRatio: "1", height: "auto" }} />
        <div className={styles.skeletonActions}>
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} width={24} height={24} radius="full" />
          ))}
        </div>
        <Skeleton width={160} height={12} />
        <Skeleton width={300} height={12} />
        <Skeleton width={220} height={12} />
      </div>
    </div>
  );
}

function RailSkeleton() {
  return (
    <ul className={styles.suggestions}>
      {Array.from({ length: 5 }).map((_, i) => (
        <li key={i} className={styles.railSkeletonRow}>
          <Skeleton width={32} height={32} radius="full" />
          <div className={styles.skeletonCol}>
            <Skeleton width={100} height={12} />
            <Skeleton width={70} height={10} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Feed() {
  const { state, dispatch } = useApp();
  const loadingNow = useFeedLoading();
  const offline = useOffline();
  const loading = state.forced === "loading" || (loadingNow && state.forced !== "offline");

  const openStory = (userId: string) => dispatch({ type: "overlay", overlay: { type: "story", userId } });

  const stories = (
    <div className={styles.stories} role="list" aria-label="Stories">
      {STORIES.map((s) => (
        <div role="listitem" key={s.userId}>
          <StoryItem
            photo={USERS[s.userId].photo}
            name={s.userId === ME_ID ? "your_story" : USERS[s.userId].handle}
            seen={!!state.seenStories[s.userId]}
            onClick={() => openStory(s.userId)}
          />
        </div>
      ))}
    </div>
  );

  let content;
  if (loading) {
    content = <FeedSkeleton />;
  } else if (offline) {
    content = (
      <>
        {stories}
        <EmptyState
          icon="wifi-off"
          title="Couldn't refresh your feed"
          body="Check your connection and try again. Your saved posts are still available."
          actionLabel="Try again"
          actionVariant="primary"
          onAction={() => {
            if (navigator.onLine) dispatch({ type: "forced", value: null });
            else dispatch({ type: "toast", message: "Still offline. We'll keep trying." });
          }}
        />
      </>
    );
  } else if (state.forced === "empty") {
    content = (
      <EmptyState
        icon="camera"
        title="Welcome to Rustogram"
        body="When you follow people, their photos and videos will show up here."
        actionLabel="Find people to follow"
        onAction={() => dispatch({ type: "navigate", route: "explore" })}
      />
    );
  } else {
    content = (
      <>
        {stories}
        {feedPosts(state).map((post) => (
          <PostCard
            key={post.id}
            post={post}
            user={USERS[post.userId]}
            liked={!!state.likes[post.id]}
            saved={!!state.saved[post.id]}
            onLike={() => dispatch({ type: "like", id: post.id })}
            onSave={() => dispatch({ type: "save", id: post.id })}
            onOpen={() => dispatch({ type: "overlay", overlay: { type: "post", postId: post.id } })}
          />
        ))}
      </>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <section className={styles.feed} aria-label="Feed">
          {content}
        </section>
        <aside className={styles.rail} aria-label="Suggestions">
          <div className={styles.account}>
            <Avatar photo={ME.photo} size="m" />
            <div className={styles.accountText}>
              <span className={styles.handle}>{ME.handle}</span>
              <span className={styles.name}>{state.profile.name}</span>
            </div>
            <Button variant="text" onClick={() => dispatch({ type: "toast", message: "Account switching isn't available yet." })}>
              Switch
            </Button>
          </div>
          <div className={styles.suggestionsHeader}>
            <span className={styles.suggestionsTitle}>Suggested for you</span>
            <button type="button" className={styles.seeAll} onClick={() => dispatch({ type: "navigate", route: "explore" })}>
              See All
            </button>
          </div>
          {loading ? (
            <RailSkeleton />
          ) : (
            <ul className={styles.suggestions}>
              {SUGGESTIONS.map((s) => (
                <SuggestionRow
                  key={s.userId}
                  user={USERS[s.userId]}
                  subtitle={s.subtitle}
                  following={!!state.following[s.userId]}
                  onToggleFollow={() => dispatch({ type: "follow", id: s.userId })}
                />
              ))}
            </ul>
          )}
          <p className={styles.footer}>
            About · Help · Press · API · Jobs · Privacy · Terms
            <br />
            <br />© 2026 Rustogram
          </p>
        </aside>
      </div>
    </div>
  );
}

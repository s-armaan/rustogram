import { useState } from "react";
import { EXPLORE_POSTS } from "../data/mock";
import type { PhotoKey } from "../data/types";
import { Button } from "../components/Button";
import { GridTile } from "../components/GridTile";
import { SearchField } from "../components/SearchField";
import { useApp } from "../state/store";
import styles from "./Explore.module.css";

const CHIPS: Array<{ label: string; keys: PhotoKey[] | null }> = [
  { label: "For you", keys: null },
  { label: "Travel", keys: ["ocean", "sunset"] },
  { label: "Design", keys: ["dusk", "peach"] },
  { label: "Food", keys: ["peach", "ember"] },
  { label: "Music", keys: ["dusk"] },
  { label: "Art", keys: ["peach", "dusk", "ember"] },
  { label: "Tech", keys: ["ocean", "dusk"] },
  { label: "Nature", keys: ["forest", "ocean"] },
];

export function Explore() {
  const { dispatch } = useApp();
  const [chip, setChip] = useState("For you");
  const [query, setQuery] = useState("");

  const keys = CHIPS.find((c) => c.label === chip)?.keys;
  const posts = keys ? EXPLORE_POSTS.filter((p) => p.media.kind === "gradient" && keys.includes(p.media.key)) : EXPLORE_POSTS;

  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <SearchField
          value={query}
          onChange={setQuery}
          placeholder="Search people, places and tags"
          label="Search Explore"
          onFocus={() => dispatch({ type: "panel", panel: "search" })}
        />
        <div className={styles.chips} role="tablist" aria-label="Topics">
          {CHIPS.map((c) => (
            <Button key={c.label} variant={chip === c.label ? "primary" : "secondary"} role="tab" aria-selected={chip === c.label} onClick={() => setChip(c.label)}>
              {c.label}
            </Button>
          ))}
        </div>
        <div className={styles.grid}>
          {posts.map((p, i) => (
            <GridTile
              key={p.id}
              // 2x2 feature tiles repeat as the 1st and 9th tile of the (filtered) list.
              size={posts.length > 3 && (i === 0 || i === 8) ? "large" : undefined}
              media={p.media}
              type={p.type}
              likes={p.likes}
              comments={p.comments}
              label={`Open ${p.type}`}
              onClick={() => dispatch({ type: "overlay", overlay: { type: "post", postId: p.id } })}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

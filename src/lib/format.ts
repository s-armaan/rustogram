import type { Media, PhotoKey } from "../data/types";

/** 1284 -> "1,284"; 48200 -> "48.2K" (used for counts on reels / tiles). */
export function formatCount(n: number): string {
  if (n >= 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return n.toLocaleString("en-US");
}

/** "1,284 likes" / "1 like". `liked` adds the current user's own like to the base count. */
export function formatLikes(base: number, liked = false): string {
  const n = base + (liked ? 1 : 0);
  return `${n.toLocaleString("en-US")} ${n === 1 ? "like" : "likes"}`;
}

/** Photo gradient token (paint style) as a CSS background. */
export function photoBackground(key: PhotoKey): string {
  return `var(--rg-photo-${key})`;
}

/** Gradient placeholder or uploaded image -> CSS `background` value. */
export function mediaBackground(media: Media): string {
  return media.kind === "gradient" ? photoBackground(media.key) : `center / cover no-repeat url("${media.src}")`;
}

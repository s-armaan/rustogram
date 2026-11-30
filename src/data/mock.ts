import type { AppNotification, Chat, Comment, PhotoKey, Post, Reel, StorySet, TileType, User } from "./types";

export const ME_ID = "me";

export const USERS: Record<string, User> = {
  me: { id: "me", handle: "rustogram.dev", name: "Rustogram Dev", photo: "ember" },
  ana: { id: "ana", handle: "ana.codes", name: "Ana Reyes", photo: "sunset" },
  lena: { id: "lena", handle: "lena", name: "Lena Fischer", photo: "ocean" },
  mikael: { id: "mikael", handle: "mikael", name: "Mikael Berg", photo: "forest" },
  tomas: { id: "tomas", handle: "tomas.p", name: "Tomás Pereira", photo: "dusk" },
  juno: { id: "juno", handle: "juno.studio", name: "Juno Studio", photo: "peach" },
  fern: { id: "fern", handle: "pixel.fern", name: "Fern", photo: "ocean" },
  rafa: { id: "rafa", handle: "rafa_ink", name: "Rafa Ink", photo: "sunset" },
  kai: { id: "kai", handle: "kai.m", name: "Kai Mori", photo: "forest" },
  nora: { id: "nora", handle: "nora", name: "Nora Vance", photo: "dusk" },
  team: { id: "team", handle: "studio.team", name: "Studio Team", photo: "ember" },
};

export const ME = USERS[ME_ID];
export const OTHER_USERS = Object.values(USERS).filter((u) => u.id !== ME_ID);

/** The people the current user follows / searches for, in display order. */
const FRIEND_IDS = ["ana", "lena", "mikael", "tomas", "juno", "fern", "rafa"];

const g = (key: PhotoKey) => ({ kind: "gradient", key }) as const;

/** Feed posts. `likes` excludes the current user's own like. */
export const FEED_POSTS: Post[] = [
  { id: "p1", userId: "ana", media: g("sunset"), caption: "Golden hour over the bay. No filter needed. #sunset", likes: 1284, comments: 48, time: "4h", type: "photo" },
  { id: "p2", userId: "lena", media: g("ocean"), caption: "Weekend reset. Salt air and zero notifications.", likes: 9401, comments: 312, time: "6h", type: "photo" },
  { id: "p3", userId: "mikael", media: g("forest"), caption: "Trail notes: three hours, zero signal, one very good sandwich.", likes: 2031, comments: 87, time: "9h", type: "photo" },
  { id: "p4", userId: "tomas", media: g("dusk"), caption: "Blue hour never gets old.", likes: 645, comments: 21, time: "12h", type: "photo" },
  { id: "p5", userId: "juno", media: g("peach"), caption: "New palette just dropped. Swipe for the full set.", likes: 3318, comments: 142, time: "1d", type: "carousel" },
  { id: "p6", userId: "fern", media: g("ocean"), caption: "Debugging at the beach, as one does.", likes: 770, comments: 33, time: "1d", type: "photo" },
];

export const INITIAL_LIKES: Record<string, boolean> = { p2: true };

const PROFILE_TILES: Array<[PhotoKey, TileType]> = [
  ["sunset", "photo"], ["ocean", "carousel"], ["forest", "video"], ["dusk", "photo"], ["peach", "photo"], ["ember", "carousel"],
  ["ocean", "video"], ["sunset", "photo"], ["forest", "photo"], ["dusk", "carousel"], ["peach", "photo"], ["ember", "video"],
];

export const PROFILE_POSTS: Post[] = PROFILE_TILES.map(([key, type], i) => ({
  id: `me${i + 1}`, userId: ME_ID, media: g(key), type,
  caption: ["Shipping day.", "Desk setup, v3.", "Compile times, visualised.", "Late-night refactor.", "Coffee and cargo.", "Rust belt sunsets.", "Benchmarks!", "Release notes.", "Weekend hike.", "Whiteboard session.", "New wallpaper.", "Demo reel."][i],
  likes: 120 + i * 37, comments: 4 + i * 3, time: `${i + 1}d`,
}));

const EXPLORE_PATTERN: Array<[PhotoKey, TileType]> = [
  ["dusk", "video"], ["forest", "photo"], ["peach", "carousel"], ["ember", "photo"], ["ocean", "video"], ["sunset", "photo"],
  ["forest", "carousel"], ["dusk", "photo"], ["ocean", "video"], ["peach", "photo"], ["sunset", "carousel"], ["ember", "photo"],
  ["ocean", "photo"], ["forest", "video"], ["dusk", "photo"], ["peach", "photo"], ["sunset", "photo"], ["ember", "carousel"],
];
export const EXPLORE_POSTS: Post[] = EXPLORE_PATTERN.map(([key, type], i) => ({
  id: `x${i}`, userId: FRIEND_IDS[i % FRIEND_IDS.length], media: g(key), type,
  caption: "Found this one on Explore.", likes: 800 + i * 410, comments: 20 + i * 17, time: "2d",
}));

export const COMMENTS: Comment[] = [
  { id: "c1", userId: "lena", text: "This light is unreal. Where was this taken?", time: "3h", likes: 12 },
  { id: "c2", userId: "mikael", text: "Okay this belongs on a postcard.", time: "3h", likes: 12 },
  { id: "c3", userId: "tomas", text: "Saving this for my next trip.", time: "2h", likes: 12 },
  { id: "c4", userId: "juno", text: "The gradient in the sky!!", time: "2h", likes: 12 },
  { id: "c5", userId: "fern", text: "Cannot believe there is no filter.", time: "1h", likes: 12 },
  { id: "c6", userId: "rafa", text: "Sending this to everyone I know.", time: "1h", likes: 12 },
];

export const STORIES: StorySet[] = [
  { userId: "me", frames: ["ember", "sunset"], seen: true },
  { userId: "ana", frames: ["sunset", "peach", "dusk", "ocean", "forest"], seen: false },
  { userId: "lena", frames: ["ocean", "forest"], seen: false },
  { userId: "mikael", frames: ["forest", "sunset", "ember"], seen: false },
  { userId: "tomas", frames: ["dusk"], seen: true },
  { userId: "juno", frames: ["peach", "ember"], seen: false },
  { userId: "fern", frames: ["ocean"], seen: false },
  { userId: "rafa", frames: ["sunset", "dusk"], seen: true },
];

export const SUGGESTIONS: Array<{ userId: string; subtitle: string }> = [
  { userId: "mikael", subtitle: "Followed by lena" },
  { userId: "tomas", subtitle: "New to Rustogram" },
  { userId: "juno", subtitle: "Followed by ana.codes" },
  { userId: "fern", subtitle: "Suggested for you" },
  { userId: "rafa", subtitle: "Followed by mikael" },
];

export const RECENT_SEARCHES = FRIEND_IDS;

export const CHATS: Chat[] = [
  {
    id: "ch1", userId: "ana", preview: "You: See you at 6 · 2h", unread: false,
    messages: [
      { id: "m1", from: "them", text: "Hey! Did you see the new Rustogram build?" },
      { id: "m2", from: "them", text: "The desktop layout feels so much faster than the web version." },
      { id: "m3", from: "me", text: "Just tried it on Windows. Startup is instant." },
      { id: "m4", from: "me", text: "Tauri was the right call for the shell." },
      { id: "m5", from: "them", text: "Right? Memory use is tiny too." },
      { id: "m6", from: "them", image: "dusk" },
      { id: "m7", from: "them", text: "Here is the new profile screen in dark mode" },
      { id: "m8", from: "me", text: "Love it. Can we ship the Explore grid next?" },
      { id: "m9", from: "them", text: "Already on my list. Pushing it tonight." },
      { id: "m10", from: "me", text: "Perfect, thank you!" },
    ],
  },
  { id: "ch2", userId: "lena", preview: "Sent a photo · 5m", unread: true, messages: [{ id: "m1", from: "them", text: "Look at this view from the ferry!" }, { id: "m2", from: "them", image: "ocean" }] },
  { id: "ch3", userId: "mikael", preview: "Haha exactly · 1h", unread: false, messages: [{ id: "m1", from: "me", text: "Three hours with no signal?" }, { id: "m2", from: "them", text: "Haha exactly" }] },
  { id: "ch4", userId: "tomas", preview: "Reacted to your message · 3h", unread: false, messages: [{ id: "m1", from: "me", text: "Blue hour again?" }, { id: "m2", from: "them", text: "Always." }] },
  { id: "ch5", userId: "juno", preview: "New build is up · 4h", unread: true, messages: [{ id: "m1", from: "them", text: "New build is up" }] },
  { id: "ch6", userId: "fern", preview: "You: Thanks! · 1d", unread: false, messages: [{ id: "m1", from: "me", text: "Thanks!" }] },
  { id: "ch7", userId: "rafa", preview: "Sent a reel · 2d", unread: false, messages: [{ id: "m1", from: "them", text: "Sent a reel" }] },
  { id: "ch8", userId: "team", preview: "Maya: Shipping Friday · 3d", unread: false, messages: [{ id: "m1", from: "them", text: "Maya: Shipping Friday" }] },
  { id: "ch9", userId: "kai", preview: "Active 2d ago", unread: false, messages: [{ id: "m1", from: "them", text: "Catch up soon?" }] },
  { id: "ch10", userId: "nora", preview: "You: lol · 5d", unread: false, messages: [{ id: "m1", from: "me", text: "lol" }] },
];

export const NOTIFICATIONS: AppNotification[] = [
  { id: "n1", section: "Today", who: "lena", userId: "lena", action: "liked your photo.", time: "2h", kind: "thumb", thumb: "sunset" },
  { id: "n2", section: "Today", who: "mikael", userId: "mikael", action: "started following you.", time: "4h", kind: "follow" },
  { id: "n3", section: "This week", who: "tomas.p", userId: "tomas", action: 'commented: "This is gorgeous"', time: "1d", kind: "thumb", thumb: "ocean" },
  { id: "n4", section: "This week", who: "juno.studio, pixel.fern and 12 others", userId: "juno", action: "liked your photo.", time: "2d", kind: "thumb", thumb: "dusk" },
  { id: "n5", section: "This week", who: "rafa_ink", userId: "rafa", action: "started following you.", time: "3d", kind: "following" },
  { id: "n6", section: "Earlier", who: "kai.m", userId: "kai", action: "mentioned you in a comment.", time: "2w", kind: "thumb", thumb: "peach" },
  { id: "n7", section: "Earlier", who: "nora", userId: "nora", action: "liked your reel.", time: "3w", kind: "thumb", thumb: "ember" },
  { id: "n8", section: "Earlier", who: "studio.team", userId: "team", action: "started following you.", time: "1mo", kind: "following" },
];

export const REELS: Reel[] = [
  { id: "r1", userId: "ana", media: "dusk", caption: "Chasing light on the Pacific coast road. Windows down, volume up. #roadtrip", audio: "Original audio · ana.codes", likes: 48200, comments: 1204 },
  { id: "r2", userId: "lena", media: "ocean", caption: "Ferry commute, but make it cinematic.", audio: "Harbour Lights · Nia Cole", likes: 21900, comments: 640 },
  { id: "r3", userId: "mikael", media: "forest", caption: "Trail running at first light.", audio: "Original audio · mikael", likes: 12400, comments: 301 },
  { id: "r4", userId: "juno", media: "peach", caption: "Colour study 07: peach and plum.", audio: "Soft Focus · Juno", likes: 8800, comments: 156 },
];

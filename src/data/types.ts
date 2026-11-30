export type PhotoKey = "sunset" | "ocean" | "forest" | "dusk" | "peach" | "ember";

/** Media is either a gradient placeholder (paint styles in Figma) or a user-selected image. */
export type Media = { kind: "gradient"; key: PhotoKey } | { kind: "image"; src: string };

export type TileType = "photo" | "video" | "carousel";

export interface User {
  id: string;
  handle: string;
  name: string;
  photo: PhotoKey;
}

export interface Post {
  id: string;
  userId: string;
  media: Media;
  caption: string;
  /** Like count excluding the current user's like. */
  likes: number;
  comments: number;
  time: string;
  type: TileType;
}

export interface Comment {
  id: string;
  userId: string;
  text: string;
  time: string;
  likes: number;
}

export interface ChatMessage {
  id: string;
  from: "me" | "them";
  text?: string;
  image?: PhotoKey;
}

export interface Chat {
  id: string;
  userId: string;
  preview: string;
  unread: boolean;
  messages: ChatMessage[];
}

export type NotificationKind = "thumb" | "follow" | "following";

export interface AppNotification {
  id: string;
  section: "Today" | "This week" | "Earlier";
  /** Bold lead-in (one or more handles). */
  who: string;
  userId: string;
  action: string;
  time: string;
  kind: NotificationKind;
  thumb?: PhotoKey;
}

export interface Reel {
  id: string;
  userId: string;
  caption: string;
  audio: string;
  media: PhotoKey;
  likes: number;
  comments: number;
}

export interface StorySet {
  userId: string;
  frames: PhotoKey[];
  seen: boolean;
}

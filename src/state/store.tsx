import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from "react";
import { CHATS, FEED_POSTS, INITIAL_LIKES, ME, PROFILE_POSTS, STORIES } from "../data/mock";
import type { Chat, Post } from "../data/types";
import { qaParams, readParam, useOnline } from "../lib/env";
import { useWindowKeydown } from "../lib/hooks";

export const ROUTES = ["feed", "explore", "reels", "messages", "profile", "settings"] as const;
export type Route = (typeof ROUTES)[number];
export type Panel = "search" | "notifications" | null;
export type Overlay = { type: "create" } | { type: "post"; postId: string } | { type: "story"; userId: string } | null;
export type Theme = "light" | "dark";
/** Forces a UI state for QA / demos: `?state=loading|offline|empty`. */
export type ForcedState = "loading" | "offline" | "empty" | null;

export interface ProfileForm {
  name: string;
  username: string;
  website: string;
  bio: string;
  suggestions: boolean;
}

export interface AppState {
  route: Route;
  panel: Panel;
  overlay: Overlay;
  moreOpen: boolean;
  theme: Theme;
  forced: ForcedState;
  toast: string | null;
  likes: Record<string, boolean>;
  saved: Record<string, boolean>;
  following: Record<string, boolean>;
  /** userId -> story set already viewed. */
  seenStories: Record<string, boolean>;
  /** Posts shared during this session; they appear in the feed and on the profile. */
  createdPosts: Post[];
  chats: Chat[];
  selectedChatId: string;
  profile: ProfileForm;
}

export type Action =
  | { type: "navigate"; route: Route }
  | { type: "panel"; panel: Panel }
  | { type: "overlay"; overlay: Overlay }
  | { type: "escape" }
  | { type: "more"; open: boolean }
  | { type: "theme"; theme: Theme }
  | { type: "like"; id: string }
  | { type: "save"; id: string }
  | { type: "follow"; id: string }
  | { type: "seeStory"; userId: string }
  | { type: "addPost"; post: Post }
  | { type: "selectChat"; id: string }
  | { type: "send"; chatId: string; text: string }
  | { type: "toast"; message: string | null }
  | { type: "profile"; patch: Partial<ProfileForm> }
  | { type: "forced"; value: ForcedState };

const THEME_KEY = "rg-theme";
const THEMES = ["light", "dark"] as const;
const PANELS = ["search", "notifications"] as const;
const FORCED_STATES = ["loading", "offline", "empty"] as const;
const QA_OVERLAYS: Record<string, Overlay> = {
  create: { type: "create" },
  post: { type: "post", postId: "p1" },
  story: { type: "story", userId: "ana" },
};

function initialTheme(): Theme {
  const fromParam = readParam("theme", THEMES);
  if (fromParam) return fromParam;
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    /* storage unavailable */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function initialState(): AppState {
  return {
    route: readParam("route", ROUTES) ?? "feed",
    panel: readParam("panel", PANELS),
    overlay: QA_OVERLAYS[qaParams.get("overlay") ?? ""] ?? null,
    moreOpen: false,
    theme: initialTheme(),
    forced: readParam("state", FORCED_STATES),
    toast: null,
    likes: { ...INITIAL_LIKES },
    saved: {},
    following: { rafa: true, team: true },
    seenStories: Object.fromEntries(STORIES.map((s) => [s.userId, s.seen])),
    createdPosts: [],
    chats: CHATS,
    selectedChatId: CHATS[0].id,
    profile: {
      name: ME.name,
      username: ME.handle,
      website: "https://rustogram.dev",
      bio: "Desktop-first photo sharing. Built with Rust + Tauri.",
      suggestions: true,
    },
  };
}

/** Flips one boolean flag in an id -> boolean record. */
export function toggle(map: Record<string, boolean>, id: string): Record<string, boolean> {
  return { ...map, [id]: !map[id] };
}

/** Feed posts, newest first: the session's own posts, then the seeded ones. */
export const feedPosts = (s: AppState): Post[] => [...s.createdPosts, ...FEED_POSTS];
/** The current user's profile grid. */
export const myPosts = (s: AppState): Post[] => [...s.createdPosts, ...PROFILE_POSTS];
/** Every post the user can open or save. */
export const allPosts = (s: AppState): Post[] => [...s.createdPosts, ...FEED_POSTS, ...PROFILE_POSTS];

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "navigate":
      return { ...state, route: action.route, panel: null, moreOpen: false };
    case "panel":
      return { ...state, panel: state.panel === action.panel ? null : action.panel, moreOpen: false };
    case "overlay":
      return { ...state, overlay: action.overlay, moreOpen: false, panel: action.overlay ? null : state.panel };
    case "escape":
      // Close the top-most layer: overlay -> panel -> more menu.
      if (state.overlay) return { ...state, overlay: null };
      if (state.panel) return { ...state, panel: null };
      if (state.moreOpen) return { ...state, moreOpen: false };
      return state;
    case "more":
      return { ...state, moreOpen: action.open };
    case "theme":
      return { ...state, theme: action.theme };
    case "like":
      return { ...state, likes: toggle(state.likes, action.id) };
    case "save":
      return { ...state, saved: toggle(state.saved, action.id) };
    case "follow":
      return { ...state, following: toggle(state.following, action.id) };
    case "seeStory":
      return state.seenStories[action.userId] ? state : { ...state, seenStories: { ...state.seenStories, [action.userId]: true } };
    case "addPost":
      return { ...state, createdPosts: [action.post, ...state.createdPosts], overlay: null, route: "feed", toast: "Your post has been shared." };
    case "selectChat":
      return {
        ...state,
        selectedChatId: action.id,
        chats: state.chats.map((c) => (c.id === action.id ? { ...c, unread: false } : c)),
      };
    case "send":
      return {
        ...state,
        chats: state.chats.map((c) =>
          c.id === action.chatId
            ? {
                ...c,
                preview: `You: ${action.text} · now`,
                messages: [...c.messages, { id: `m${c.messages.length + 1}-${action.text.length}`, from: "me", text: action.text }],
              }
            : c,
        ),
      };
    case "toast":
      return { ...state, toast: action.message };
    case "profile":
      return { ...state, profile: { ...state.profile, ...action.patch } };
    case "forced":
      return { ...state, forced: action.value };
    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState);

  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      /* storage unavailable */
    }
  }, [state.theme]);

  // Auto-dismiss toasts.
  useEffect(() => {
    if (!state.toast) return;
    const id = window.setTimeout(() => dispatch({ type: "toast", message: null }), 3200);
    return () => window.clearTimeout(id);
  }, [state.toast]);

  useWindowKeydown((e) => {
    if (e.key === "Escape") dispatch({ type: "escape" });
  });

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside <AppProvider>");
  return ctx;
}

/** True when the browser is offline or `?state=offline` forces the offline UI. */
export function useOffline(): boolean {
  const { state } = useApp();
  const online = useOnline();
  return state.forced === "offline" || !online;
}

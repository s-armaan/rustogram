import { useRef } from "react";
import { useMediaQuery, useOutsideClick } from "../lib/hooks";
import { useApp, type Action, type Route } from "../state/store";
import { Icon, type IconName } from "./Icon";
import { LogoMark } from "./LogoMark";
import styles from "./Sidebar.module.css";

type NavId = "home" | "search" | "explore" | "reels" | "messages" | "notifications" | "create" | "profile" | "more";

interface NavEntry {
  id: NavId;
  label: string;
  icon: IconName;
  /** What clicking the entry does. */
  action: Action;
}

const ITEMS: NavEntry[] = [
  { id: "home", label: "Home", icon: "home", action: { type: "navigate", route: "feed" } },
  { id: "search", label: "Search", icon: "search", action: { type: "panel", panel: "search" } },
  { id: "explore", label: "Explore", icon: "compass", action: { type: "navigate", route: "explore" } },
  { id: "reels", label: "Reels", icon: "reels", action: { type: "navigate", route: "reels" } },
  { id: "messages", label: "Messages", icon: "send", action: { type: "navigate", route: "messages" } },
  { id: "notifications", label: "Notifications", icon: "heart", action: { type: "panel", panel: "notifications" } },
  { id: "create", label: "Create", icon: "plus-square", action: { type: "overlay", overlay: { type: "create" } } },
  { id: "profile", label: "Profile", icon: "user", action: { type: "navigate", route: "profile" } },
];

const ROUTE_TO_NAV: Record<Route, NavId> = {
  feed: "home", explore: "explore", reels: "reels", messages: "messages", profile: "profile", settings: "more",
};

/**
 * Figma "Sidebar" (244px) and "SidebarCollapsed" (72px). Collapses below 1280px window width and
 * whenever a flyout panel (Search / Notifications) is open.
 */
export function Sidebar() {
  const { state, dispatch } = useApp();
  const narrow = useMediaQuery("(max-width: 1279px)");
  const collapsed = narrow || state.panel !== null;
  const moreRef = useRef<HTMLDivElement>(null);
  useOutsideClick(moreRef, () => dispatch({ type: "more", open: false }), state.moreOpen);

  const active: NavId = state.overlay?.type === "create" ? "create" : state.panel ?? ROUTE_TO_NAV[state.route];

  const renderItem = ({ id, label, icon, action }: NavEntry) => (
    <button
      key={id}
      type="button"
      className={styles.item}
      aria-current={active === id ? "page" : undefined}
      aria-label={collapsed ? label : undefined}
      title={collapsed ? label : undefined}
      onClick={() => dispatch(action)}
    >
      <Icon name={icon} size={24} strokeWidth={active === id ? 2.75 : 2} />
      <span className={styles.label}>{label}</span>
    </button>
  );

  return (
    <nav className={styles.root} data-collapsed={collapsed} aria-label="Main">
      <button type="button" className={styles.logo} onClick={() => dispatch({ type: "navigate", route: "feed" })} aria-label="Rustogram home">
        <LogoMark size={32} />
        <span className={styles.wordmark}>Rustogram</span>
      </button>
      {ITEMS.map(renderItem)}
      <span className={styles.spacer} />
      <div className={styles.more} ref={moreRef}>
        {state.moreOpen && (
          <div className={styles.popover} role="menu">
            <button type="button" role="menuitem" className={styles.popItem} onClick={() => dispatch({ type: "navigate", route: "settings" })}>
              <Icon name="settings" size={20} /> Settings
            </button>
            <button
              type="button"
              role="menuitem"
              className={styles.popItem}
              onClick={() => dispatch({ type: "theme", theme: state.theme === "dark" ? "light" : "dark" })}
            >
              <Icon name="smile" size={20} /> Switch appearance
            </button>
          </div>
        )}
        {renderItem({ id: "more", label: "More", icon: "menu", action: { type: "more", open: !state.moreOpen } })}
      </div>
    </nav>
  );
}

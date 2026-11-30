import { Icon } from "./components/Icon";
import { Sidebar } from "./components/Sidebar";
import { TitleBar } from "./components/TitleBar";
import { Toast } from "./components/Toast";
import { showTitleBar } from "./lib/env";
import { Explore } from "./screens/Explore";
import { Feed } from "./screens/Feed";
import { Messages } from "./screens/Messages";
import { Profile } from "./screens/Profile";
import { Reels } from "./screens/Reels";
import { Settings } from "./screens/Settings";
import { CreatePostModal } from "./screens/overlays/CreatePostModal";
import { PostDetailModal } from "./screens/overlays/PostDetailModal";
import { StoryViewer } from "./screens/overlays/StoryViewer";
import { NotificationsPanel } from "./screens/panels/NotificationsPanel";
import { SearchPanel } from "./screens/panels/SearchPanel";
import { AppProvider, useApp, useOffline, type Route } from "./state/store";
import styles from "./App.module.css";

const SCREENS: Record<Route, () => React.JSX.Element> = {
  feed: Feed,
  explore: Explore,
  reels: Reels,
  messages: Messages,
  profile: Profile,
  settings: Settings,
};

function Shell() {
  const { state } = useApp();
  const offline = useOffline();
  const Screen = SCREENS[state.route];
  const { overlay } = state;

  return (
    <div className={styles.app} data-titlebar={showTitleBar}>
      {showTitleBar && <TitleBar />}
      {offline && state.route === "feed" && (
        <div className={styles.banner} role="status">
          <Icon name="wifi-off" size={16} />
          You're offline. Showing saved posts.
        </div>
      )}
      <div className={styles.body}>
        <Sidebar />
        {state.panel === "search" && <SearchPanel />}
        {state.panel === "notifications" && <NotificationsPanel />}
        <main className={styles.main} data-route={state.route} tabIndex={-1}>
          <Screen />
        </main>
      </div>
      {overlay?.type === "create" && <CreatePostModal />}
      {overlay?.type === "post" && <PostDetailModal key={overlay.postId} postId={overlay.postId} />}
      {overlay?.type === "story" && <StoryViewer key={overlay.userId} userId={overlay.userId} />}
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}

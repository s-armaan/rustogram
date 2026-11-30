import { useState } from "react";
import { ME_ID, OTHER_USERS, RECENT_SEARCHES, USERS } from "../../data/mock";
import { SearchField } from "../../components/SearchField";
import { SearchResultRow } from "../../components/SearchResultRow";
import { useApp } from "../../state/store";
import styles from "./Panel.module.css";

/** Figma "Search" flyout (397px next to the collapsed sidebar). */
export function SearchPanel() {
  const { state, dispatch } = useApp();
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState(RECENT_SEARCHES);

  const q = query.trim().toLowerCase();
  const results = q ? OTHER_USERS.filter((u) => u.handle.toLowerCase().includes(q) || u.name.toLowerCase().includes(q)) : [];

  const open = (userId: string) => {
    if (userId === ME_ID) dispatch({ type: "navigate", route: "profile" });
    else dispatch({ type: "toast", message: "Other people's profiles aren't available in this build yet." });
  };

  const subtitle = (userId: string) => `${USERS[userId].name}${state.following[userId] ? " · Following" : ""}`;

  let body;
  if (q) {
    body = results.length ? (
      <ul>
        {results.map((u) => (
          <SearchResultRow key={u.id} user={u} subtitle={subtitle(u.id)} onOpen={() => open(u.id)} />
        ))}
      </ul>
    ) : (
      <p className={styles.empty}>No results found.</p>
    );
  } else {
    body = (
      <>
        <div className={styles.sectionHeader}>
          <h3>Recent</h3>
          {recent.length > 0 && (
            <button type="button" className={styles.clear} onClick={() => setRecent([])}>
              Clear all
            </button>
          )}
        </div>
        {recent.length === 0 ? (
          <p className={styles.empty}>No recent searches.</p>
        ) : (
          <ul>
            {recent.map((id) => (
              <SearchResultRow key={id} user={USERS[id]} subtitle={subtitle(id)} onOpen={() => open(id)} onRemove={() => setRecent(recent.filter((r) => r !== id))} />
            ))}
          </ul>
        )}
      </>
    );
  }

  return (
    <aside className={styles.panel} aria-label="Search">
      <h2 className={styles.title}>Search</h2>
      <div className={styles.searchWrap}>
        <SearchField value={query} onChange={setQuery} autoFocus />
      </div>
      <div className={styles.divider} />
      {body}
    </aside>
  );
}

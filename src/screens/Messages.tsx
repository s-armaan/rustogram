import { useEffect, useRef, useState } from "react";
import { USERS } from "../data/mock";
import { Avatar } from "../components/Avatar";
import { ChatListItem } from "../components/ChatListItem";
import { Icon } from "../components/Icon";
import { IconButton } from "../components/IconButton";
import { MessageBubble } from "../components/MessageBubble";
import { photoBackground } from "../lib/format";
import { useApp } from "../state/store";
import styles from "./Messages.module.css";

export function Messages() {
  const { state, dispatch } = useApp();
  const chat = state.chats.find((c) => c.id === state.selectedChatId) ?? state.chats[0];
  const user = USERS[chat.userId];
  const [draft, setDraft] = useState("");
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view.
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.id, chat.messages.length]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    dispatch({ type: "send", chatId: chat.id, text });
    setDraft("");
  };

  return (
    <div className={styles.page}>
      <section className={styles.list} aria-label="Conversations">
        <header className={styles.listHeader}>
          <button type="button" className={styles.account}>
            {state.profile.username}
            <Icon name="chevron-down" size={16} />
          </button>
          <IconButton icon="edit" label="New message" onClick={() => dispatch({ type: "toast", message: "New messages aren't available yet." })} />
        </header>
        <div className={styles.subheader}>
          <h2>Messages</h2>
          <button type="button" className={styles.requests}>
            Requests
          </button>
        </div>
        <div className={styles.chats}>
          {state.chats.map((c) => (
            <ChatListItem key={c.id} chat={c} user={USERS[c.userId]} selected={c.id === chat.id} onSelect={() => dispatch({ type: "selectChat", id: c.id })} />
          ))}
        </div>
      </section>

      <section className={styles.thread} aria-label={`Conversation with ${user.handle}`}>
        <header className={styles.threadHeader}>
          <Avatar photo={user.photo} size="s" />
          <div className={styles.threadTitle}>
            <span className={styles.threadName}>{user.handle}</span>
            <span className={styles.status}>Active now</span>
          </div>
          <div className={styles.threadActions}>
            <IconButton icon="phone" label="Voice call" />
            <IconButton icon="video" label="Video call" />
            <IconButton icon="info" label="Conversation details" />
          </div>
        </header>

        <div className={styles.messages} ref={listRef}>
          <p className={styles.stamp}>Today 10:42 AM</p>
          {chat.messages.map((m, i) => {
            const next = chat.messages[i + 1];
            const endOfGroup = !next || next.from !== m.from;
            return (
              <div key={m.id} className={`${styles.row} ${m.from === "me" ? styles.mine : ""}`}>
                {m.from === "them" && (endOfGroup ? <Avatar photo={user.photo} size="xs" /> : <span className={styles.avatarSpacer} />)}
                {m.image ? (
                  <span className={styles.photo} style={{ background: photoBackground(m.image) }} role="img" aria-label="Photo message" />
                ) : (
                  <MessageBubble direction={m.from === "me" ? "sent" : "received"}>{m.text ?? ""}</MessageBubble>
                )}
              </div>
            );
          })}
        </div>

        <form
          className={styles.composer}
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <div className={styles.pill}>
            <IconButton icon="smile" label="Emoji" />
            <input className={styles.input} value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Message…" aria-label="Message" />
            {draft.trim() ? (
              <button type="submit" className={styles.send}>
                Send
              </button>
            ) : (
              <>
                <IconButton icon="image" label="Attach photo" />
                <IconButton icon="heart" label="Send a like" onClick={() => dispatch({ type: "send", chatId: chat.id, text: "❤" })} />
              </>
            )}
          </div>
        </form>
      </section>
    </div>
  );
}

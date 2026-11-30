import styles from "./MessageBubble.module.css";

/** Figma "MessageBubble": Direction = Received / Sent. */
export function MessageBubble({ direction, children }: { direction: "received" | "sent"; children: string }) {
  return <p className={`${styles.bubble} ${direction === "sent" ? styles.sent : styles.received}`}>{children}</p>;
}

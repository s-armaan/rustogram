import { Button } from "./Button";
import { Icon, type IconName } from "./Icon";
import styles from "./EmptyState.module.css";

interface EmptyStateProps {
  icon?: IconName;
  title: string;
  body: string;
  actionLabel?: string;
  onAction?: () => void;
  /** Error states use a filled primary action; empty states use the text action. */
  actionVariant?: "primary" | "text";
}

/** Figma "EmptyState": circled icon, title, body and one action. */
export function EmptyState({ icon = "camera", title, body, actionLabel, onAction, actionVariant = "text" }: EmptyStateProps) {
  return (
    <div className={styles.root}>
      <span className={styles.ring}>
        <Icon name={icon} size={44} strokeWidth={1.5} />
      </span>
      <h2 className={styles.title}>{title}</h2>
      <p className={styles.body}>{body}</p>
      {actionLabel && (
        <Button variant={actionVariant} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

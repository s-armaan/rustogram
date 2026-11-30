import { useApp } from "../state/store";
import { Icon } from "./Icon";
import styles from "./Toast.module.css";

/** Transient confirmation message (auto-dismissed by the store after ~3s). */
export function Toast() {
  const { state } = useApp();
  if (!state.toast) return null;
  return (
    <div className={styles.toast} role="status" aria-live="polite">
      <Icon name="check" size={16} />
      {state.toast}
    </div>
  );
}

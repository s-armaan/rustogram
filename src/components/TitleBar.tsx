import { getCurrentWindow } from "@tauri-apps/api/window";
import { isTauri } from "../lib/env";
import { Icon } from "./Icon";
import { LogoMark } from "./LogoMark";
import styles from "./TitleBar.module.css";

/** The Tauri window, or null in a plain browser tab (design QA), where the controls are inert. */
const appWindow = () => (isTauri ? getCurrentWindow() : null);

/**
 * Figma "TitleBar": 32px Windows 11-style custom title bar. Dragging and double-click-to-maximize
 * come from `data-tauri-drag-region`; the window is created with decorations disabled on Windows.
 */
export function TitleBar() {
  return (
    <header className={styles.bar} data-tauri-drag-region>
      <LogoMark size={16} />
      <span className={styles.title}>Rustogram</span>
      <span className={styles.spacer} />
      <div className={styles.controls}>
        <button type="button" className={styles.control} aria-label="Minimize" onClick={() => void appWindow()?.minimize()}>
          <Icon name="minus" size={12} strokeWidth={1.25} />
        </button>
        <button type="button" className={styles.control} aria-label="Maximize" onClick={() => void appWindow()?.toggleMaximize()}>
          <Icon name="square" size={10} strokeWidth={1.25} />
        </button>
        <button type="button" className={`${styles.control} ${styles.close}`} aria-label="Close" onClick={() => void appWindow()?.close()}>
          <Icon name="x" size={12} strokeWidth={1.25} />
        </button>
      </div>
    </header>
  );
}

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { IconButton } from "./IconButton";
import styles from "./Modal.module.css";

interface ModalProps {
  children: ReactNode;
  onClose: () => void;
  /** Design width/height in px; the dialog shrinks to fit the window (viewport - 96px). */
  width: number;
  height: number;
  label: string;
}

/** Dim scrim + centred dialog. Esc and scrim clicks close it (Esc is handled in the app store). */
export function Modal({ children, onClose, width, height, label }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => previous?.focus?.();
  }, []);

  return (
    <div
      className={styles.scrim}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <IconButton icon="x" size={28} label="Close" tone="inherit" className={styles.close} onClick={onClose} />
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        style={{ "--w": `${width}px`, "--h": `${height}px` } as CSSProperties}
      >
        {children}
      </div>
    </div>
  );
}

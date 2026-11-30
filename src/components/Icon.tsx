import { ICONS, type IconName } from "./icons";
import styles from "./Icon.module.css";

interface IconProps {
  name: IconName;
  /** Pixel size; icons are drawn on a 24px grid. */
  size?: number;
  /** Stroke width in pixels (non-scaling, like Figma). */
  strokeWidth?: number;
  className?: string;
}

/** Decorative SVG icon (colour from `currentColor`); put the accessible name on the parent control. */
export function Icon({ name, size = 24, strokeWidth = 2, className }: IconProps) {
  const def = ICONS[name];
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={def.filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`${styles.icon} ${className ?? ""}`}
      style={{ flex: "none" }}
      aria-hidden="true"
    >
      {def.node}
    </svg>
  );
}

export type { IconName };

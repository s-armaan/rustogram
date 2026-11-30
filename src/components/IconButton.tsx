import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./Icon";
import styles from "./IconButton.module.css";

interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: IconName;
  /** Accessible name (icon-only buttons have no visible text). */
  label: string;
  size?: number;
  strokeWidth?: number;
  /** Toggle state for like / save style buttons. */
  pressed?: boolean;
  iconClassName?: string;
  /** "inherit" takes the surrounding text colour (buttons drawn over photos / video). */
  tone?: "default" | "secondary" | "inherit";
}

/** Icon-only button: label, optional pressed state and an icon colour that follows the theme. */
export function IconButton({ icon, label, size = 24, strokeWidth, pressed, iconClassName, tone = "default", className, type = "button", ...rest }: IconButtonProps) {
  const toneClass = tone === "default" ? "" : styles[tone];
  return (
    <button type={type} aria-label={label} aria-pressed={pressed} className={`${styles.button} ${toneClass} ${className ?? ""}`} {...rest}>
      <Icon name={icon} size={size} strokeWidth={strokeWidth} className={iconClassName} />
    </button>
  );
}

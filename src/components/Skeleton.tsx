import type { CSSProperties } from "react";
import styles from "./Skeleton.module.css";

interface SkeletonProps {
  width?: number | string;
  height?: number | string;
  /** Radius token name: "sm" | "md" | "full". */
  radius?: "sm" | "md" | "full";
  style?: CSSProperties;
}

/** Loading placeholder block (shimmer animation; disabled with prefers-reduced-motion). */
export function Skeleton({ width = "100%", height = 12, radius = "sm", style }: SkeletonProps) {
  return <span className={styles.sk} style={{ width, height, borderRadius: `var(--rg-radius-${radius})`, ...style }} aria-hidden="true" />;
}

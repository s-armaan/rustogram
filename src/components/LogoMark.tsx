import { Icon } from "./Icon";

/** Figma "LogoMark": gradient rounded square + camera glyph (XS 16 / S 24 / M 32 / L 56). */
export function LogoMark({ size = 32 }: { size?: number }) {
  const radius = size >= 56 ? "var(--rg-radius-lg)" : size >= 24 ? "var(--rg-radius-md)" : "var(--rg-radius-sm)";
  return (
    <span
      aria-hidden="true"
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flex: "none",
        width: size,
        height: size,
        borderRadius: radius,
        background: "var(--rg-photo-logo)",
        color: "var(--rg-color-text-on-action)",
      }}
    >
      <Icon name="camera" size={Math.round(size * 0.58)} strokeWidth={size >= 32 ? 2 : 1.5} />
    </span>
  );
}

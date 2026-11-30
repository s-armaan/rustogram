import { useEffect, useState } from "react";

/** True when running inside the Tauri webview (not a plain browser / vite dev tab). */
export const isTauri = "__TAURI_INTERNALS__" in window;

/** URL query parameters. Doubles as the QA hook: ?route=&panel=&overlay=&state=&theme=&titlebar= */
export const qaParams = new URLSearchParams(window.location.search);

/** Returns the query parameter `name` if it is one of `allowed`, otherwise null. */
export function readParam<T extends string>(name: string, allowed: readonly T[]): T | null {
  const value = qaParams.get(name);
  return allowed.find((a) => a === value) ?? null;
}

/**
 * The custom window title bar is only used on Windows, where the Tauri window is created with
 * `decorations: false` (see src-tauri/tauri.windows.conf.json). macOS / Linux keep native chrome.
 * `?titlebar=1` forces it on for design QA in a normal browser tab.
 */
export const showTitleBar = qaParams.get("titlebar") === "1" || /Windows/i.test(navigator.userAgent);

/** Tracks browser connectivity (drives the offline banner and error state in the feed). */
export function useOnline(): boolean {
  const [online, setOnline] = useState(() => navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);
  return online;
}

import { useEffect, useRef, useState } from "react";

/** Subscribes to a CSS media query (e.g. the sidebar collapses below 1280px). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, [query]);
  return matches;
}

/** Keeps a ref pointing at the latest callback so listeners can subscribe once and never go stale. */
function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => {
    ref.current = value;
  });
  return ref;
}

/** Calls `handler` when a mousedown happens outside of `ref`'s element. */
export function useOutsideClick(ref: React.RefObject<HTMLElement | null>, handler: () => void, active: boolean) {
  const latest = useLatest(handler);
  useEffect(() => {
    if (!active) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) latest.current();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [ref, latest, active]);
}

/** Subscribes once to window `keydown`; always runs the latest `handler`. */
export function useWindowKeydown(handler: (e: KeyboardEvent) => void) {
  const latest = useLatest(handler);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => latest.current(e);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [latest]);
}

/** True when a key event came from a field the user is typing into (shortcuts should ignore it). */
export function isTextEntry(target: EventTarget | null): boolean {
  return target instanceof HTMLElement && target.matches("input, textarea, select, [contenteditable='true']");
}

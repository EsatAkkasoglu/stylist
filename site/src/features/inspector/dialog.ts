// Modal helpers shared by the inspector sheet and the command palette: focus trap + Escape + focus restore, and a
// live media query.
import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

const FOCUSABLE = 'a[href],button:not([disabled]),video[controls],summary,input:not([disabled]),textarea:not([disabled]),select:not([disabled]),[tabindex]:not([tabindex="-1"])';
/** open modals, newest last; only the top one handles Tab and Escape */
const stack: object[] = [];

/** While active: focus [data-autofocus] (or the first focusable), keep Tab inside, Escape calls onClose; restore focus on close.
 *  Inside AnimatePresence pass useIsPresent() as active, so this ends when the exit starts, not after it. */
export function useModalFocus(ref: RefObject<HTMLElement | null>, active: boolean, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    if (!active) return;
    const token = {};
    stack.push(token);
    const prev = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const raf = requestAnimationFrame(() => {
      const el = ref.current;
      (el?.querySelector<HTMLElement>("[data-autofocus]") ?? el?.querySelector<HTMLElement>(FOCUSABLE) ?? el)?.focus({ preventScroll: true });
    });
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== token) return;
      if (e.key === "Escape") { e.preventDefault(); close.current(); return; }
      const el = ref.current;
      if (e.key !== "Tab" || !el) return;
      const items = [...el.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(n => n.getClientRects().length > 0);
      if (!items.length) { e.preventDefault(); el.focus(); return; }
      const first = items[0]!, last = items[items.length - 1]!, cur = document.activeElement;
      if (e.shiftKey && (cur === first || !el.contains(cur))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (cur === last || !el.contains(cur))) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKey);
      stack.splice(stack.indexOf(token), 1);
      // only when focus is still ours (or lost to body): if the modal opened another one, that one keeps focus
      const cur = document.activeElement;
      if (prev?.isConnected && (!cur || cur === document.body || ref.current?.contains(cur))) prev.focus({ preventScroll: true });
    };
  }, [active, ref]);
}

/** live window.matchMedia(query).matches */
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    cb => { const m = window.matchMedia(query); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

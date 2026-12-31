/**
 * Ref for a scrolling list inside a dialog.
 *
 * The dialog's page-scroll lock cancels any drag whose first movement is more sideways than
 * vertical, and on a phone that kills the whole drag: a thumb pulling back up a list arcs
 * sideways, so the list stuck. Drags that start inside the list never reach the lock; the list
 * keeps the scroll to itself with `overscroll-behavior: contain`.
 */
export function ownTouchScroll(el: HTMLElement | null) {
  if (!el) return;
  const keep = (e: Event) => e.stopPropagation();
  el.addEventListener("touchmove", keep, { passive: true });
  return () => el.removeEventListener("touchmove", keep);
}

/**
 * `onOpenAutoFocus` for a picker dialog: on a touch screen, focus the dialog rather than its
 * search box, so opening the list does not raise the keyboard over half of it. Tapping the
 * search box still does.
 */
export function quietOpen(e: Event) {
  if (typeof window === "undefined" || !window.matchMedia?.("(pointer: coarse)").matches) return;
  e.preventDefault();
  if (e.target instanceof HTMLElement) e.target.focus({ preventScroll: true });
}

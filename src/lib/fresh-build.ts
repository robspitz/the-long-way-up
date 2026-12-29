/**
 * Keeps an open page on the newest published build. A tab left open across a
 * publish carries on running old code, so the page asks the server which build
 * is live and reloads itself when it is behind: once per build in the normal
 * run of things, and once more if the old code has just fallen over.
 */
const KEY = "lwu-reloaded-for";
const CRASH_KEY = "lwu-crash-reload-for";

/** True when the page is older than the server and this reason has not yet used its reload. */
export function shouldReload(
  mine: string,
  live: string | undefined,
  already: string | null,
): boolean {
  return Boolean(live) && live !== mine && already !== live;
}

export async function reloadIfBehind(reason: "check" | "crash" = "check"): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const res = await fetch(`/api/version?t=${Date.now()}`, { cache: "no-store" });
    if (!res.ok) return false;
    const { build } = (await res.json()) as { build?: string };
    const key = reason === "crash" ? CRASH_KEY : KEY;
    if (!shouldReload(__BUILD_ID__, build, window.sessionStorage.getItem(key))) return false;
    window.sessionStorage.setItem(key, build ?? "");
    window.location.reload();
    return true;
  } catch {
    /* offline: carry on with what we have */
    return false;
  }
}

/** Checks on arrival, whenever the page comes back into view, and every few minutes while it is open. */
export function watchForNewBuild(): () => void {
  if (typeof window === "undefined") return () => {};
  const check = () => {
    if (document.visibilityState === "visible") void reloadIfBehind();
  };
  check();
  document.addEventListener("visibilitychange", check);
  window.addEventListener("focus", check);
  window.addEventListener("pageshow", check);
  window.addEventListener("online", check);
  const timer = window.setInterval(check, 3 * 60 * 1000);
  return () => {
    document.removeEventListener("visibilitychange", check);
    window.removeEventListener("focus", check);
    window.removeEventListener("pageshow", check);
    window.removeEventListener("online", check);
    window.clearInterval(timer);
  };
}

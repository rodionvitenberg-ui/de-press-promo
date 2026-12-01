/**
 * Dual Dark Sanctuary theme controller — exact parity with the Flutter app's
 * `SanctuaryThemeMode` (`twilight` default | `moonlit` Moonlit Night).
 *
 * Persists selection in `localStorage["tt-sanctuary-theme"]` and cookie
 * `tt-theme` (Lax, 1 year). Applies `data-sanctuary="twilight" | "moonlit"`
 * on `<html>`, updates the header theme toggle button state, and emits
 * `"tt:themechange"` for runtime listeners.
 */

export type SanctuaryTheme = "twilight" | "moonlit";

export const THEME_STORAGE_KEY = "tt-sanctuary-theme";
export const THEME_COOKIE_NAME = "tt-theme";
export const DEFAULT_SANCTUARY_THEME: SanctuaryTheme = "twilight";

export function normalizeSanctuaryTheme(raw: string | null | undefined): SanctuaryTheme {
  return raw === "moonlit" ? "moonlit" : "twilight";
}

export function readStoredSanctuaryTheme(): SanctuaryTheme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "moonlit" || stored === "twilight") return stored;
  } catch {
    /* private mode / blocked storage */
  }
  const match = document.cookie.match(/(?:^|;\s*)tt-theme=(twilight|moonlit)(?:;|$)/);
  if (match) return normalizeSanctuaryTheme(match[1]);
  return normalizeSanctuaryTheme(document.documentElement.dataset.sanctuary);
}

export function applySanctuaryTheme(mode: SanctuaryTheme, persist = true): void {
  document.documentElement.dataset.sanctuary = mode;

  if (persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, mode);
    } catch {
      /* ignore storage failure */
    }
    try {
      document.cookie = `${THEME_COOKIE_NAME}=${mode}; path=/; max-age=31536000; samesite=lax`;
    } catch {
      /* ignore cookie failure */
    }
  }

  const metaTheme = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.content = mode === "moonlit" ? "#06070B" : "#151725";
  }

  document.querySelectorAll<HTMLButtonElement>("[data-theme-toggle]").forEach((btn) => {
    const isMoonlit = mode === "moonlit";
    btn.setAttribute("aria-pressed", String(isMoonlit));
    btn.dataset.activeTheme = mode;
    const labelTwilight = btn.dataset.labelTwilight || "Twilight";
    const labelMoonlit = btn.dataset.labelMoonlit || "Moonlit Night";
    const nextLabel = isMoonlit ? labelTwilight : labelMoonlit;
    const currentLabel = isMoonlit ? labelMoonlit : labelTwilight;
    btn.setAttribute("title", `${currentLabel} → ${nextLabel}`);
    btn.setAttribute("aria-label", `${currentLabel} → ${nextLabel}`);
  });

  window.dispatchEvent(new CustomEvent("tt:themechange", { detail: { mode } }));
}

export function initTheme(): () => void {
  const initial = readStoredSanctuaryTheme();
  applySanctuaryTheme(initial, false);

  const onClick = (e: Event) => {
    const target = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
      "[data-theme-toggle]",
    );
    if (!target) return;
    e.preventDefault();
    const current = normalizeSanctuaryTheme(document.documentElement.dataset.sanctuary);
    const next: SanctuaryTheme = current === "moonlit" ? "twilight" : "moonlit";
    applySanctuaryTheme(next, true);
  };

  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY && e.newValue) {
      applySanctuaryTheme(normalizeSanctuaryTheme(e.newValue), false);
    }
  };

  document.addEventListener("click", onClick);
  window.addEventListener("storage", onStorage);

  return () => {
    document.removeEventListener("click", onClick);
    window.removeEventListener("storage", onStorage);
  };
}

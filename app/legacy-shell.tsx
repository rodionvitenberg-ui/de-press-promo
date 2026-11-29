import type { ReactNode } from "react";

/**
 * Shared styles and pre-paint navigation state for the promo pages and Almanac.
 *
 * main.css is linked (not imported) so url(../assets/...) keeps working.
 *
 * The page-curtain div and the inline boot-state script sit ahead of the page
 * markup: the curtain must exist and cover the screen before the first paint
 * of a navigation-entered page, and the loader cover before the first paint
 * of a direct open.
 */

// The leaving page sets the flag just before navigation. Direct visits to the
// shop, PRO, account and reader skip the scene loader.
const BOOT_STATE_SCRIPT = `(function () {
  try {
    var path = location.pathname.split("/")[1];
    var fromLink = sessionStorage.getItem("dp-nav") === "1";
    sessionStorage.removeItem("dp-nav");
    if (path === "safety") return;
    if (fromLink) document.documentElement.classList.add("dp-nav-in");
    else if (!["account", "shop", "pro", "meanings"].includes(path))
      document.documentElement.classList.add("dp-boot-load");
  } catch (e) {}
})();`;

export function LegacyShell({ children }: { children: ReactNode }) {
  return (
    <>
      <link
        rel="stylesheet"
        href="/static/css/main.css"
      />
      <link
        rel="stylesheet"
        href="/static/css/depress.css"
      />
      <div className="page-curtain" aria-hidden="true" />
      <script dangerouslySetInnerHTML={{ __html: BOOT_STATE_SCRIPT }} />
      {children}
    </>
  );
}

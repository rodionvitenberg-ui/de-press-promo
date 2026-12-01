import type { ReactNode } from "react";

/**
 * Legacy runtime shell, shared by app/(legacy)/layout.tsx and the root
 * app/not-found.tsx (the 404 renders outside the (legacy) group, inside the
 * minimal root layout).
 *
 * main.css is linked (not imported) so url(../assets/...) keeps working.
 *
 * The page-curtain div and the inline boot-state script sit ahead of the page
 * markup: the curtain must exist and cover the screen before the first paint
 * of a navigation-entered page, and the loader cover before the first paint
 * of a direct open.
 */

/**
 * Runs inline, before the page markup parses:
 * 1) Resolves stored Dual Dark Sanctuary theme (`twilight` default | `moonlit`)
 *    before first paint to prevent theme flash.
 * 2) Consumes `sessionStorage["dp-nav"]` (curtain enter) or sets `dp-boot-load`
 *    (preloader cover on direct opens); `/safety/` stays runtime-less.
 */
const BOOT_STATE_SCRIPT = `(function(){try{var th=localStorage.getItem("tt-sanctuary-theme");if(th!=="moonlit"&&th!=="twilight"){var m=document.cookie.match(/(?:^|;\\s*)tt-theme=(twilight|moonlit)(?:;|$)/);th=m?m[1]:"twilight";}document.documentElement.dataset.sanctuary=th;}catch(e){document.documentElement.dataset.sanctuary="twilight";}try{if(/\\/safety\\/?$/.test(location.pathname)){sessionStorage.removeItem("dp-nav");return;}if(sessionStorage.getItem("dp-nav")==="1"){sessionStorage.removeItem("dp-nav");document.documentElement.classList.add("dp-nav-in");}else{document.documentElement.classList.add("dp-boot-load");}}catch(e){}})();`;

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

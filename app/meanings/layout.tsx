import type { ReactNode } from "react";
import { getTranslator } from "@/i18n";
import { getRequestLocale } from "@/lib/server-locale";
import {
  SiteFooter,
  SiteHeader,
  SiteMenu,
  SiteMenuBack,
  SiteMenuPanel,
} from "@/components/pages/shared";
import AlmanacRuntimeBoot from "@/components/almanac/AlmanacRuntimeBoot";

/**
 * Almanac Layout (`/meanings/*`):
 * Child of root `app/layout.tsx` (never renders `<html>`/`<body>`).
 * Shares `main.css` + `depress.css`, Dual Dark Sanctuary pre-paint theme script,
 * header (with account pill, burger button & theme toggle), burger menu
 * (`almanac` active), footer (reading live `dp-locale`), and lightweight
 * `AlmanacRuntimeBoot` (no 3D GLB wait for fast SEO).
 */
const ALMANAC_BOOT_SCRIPT = `(function(){try{var th=localStorage.getItem("tt-sanctuary-theme");if(th!=="moonlit"&&th!=="twilight"){var m=document.cookie.match(/(?:^|;\\s*)tt-theme=(twilight|moonlit)(?:;|$)/);th=m?m[1]:"twilight";}document.documentElement.dataset.sanctuary=th;}catch(e){document.documentElement.dataset.sanctuary="twilight";}try{if(sessionStorage.getItem("dp-nav")==="1"){sessionStorage.removeItem("dp-nav");document.documentElement.classList.add("dp-nav-in");}}catch(e){}})();`;

export default async function AlmanacLayout({
  children,
}: {
  children: ReactNode;
}) {
  const locale = await getRequestLocale();
  const t = getTranslator(locale);
  const href = (bare: string) => bare;

  return (
    <>
      <link rel="stylesheet" href="/static/css/main.css" />
      <link rel="stylesheet" href="/static/css/depress.css" />
      <div className="page-curtain" aria-hidden="true" />
      <div className="almanac-oak-bg" aria-hidden="true" />
      <script dangerouslySetInnerHTML={{ __html: ALMANAC_BOOT_SCRIPT }} />

      <div className="site-wrapper almanac-site-wrapper">
        <SiteHeader t={t} href={href} />
        <SiteMenuBack />
        <SiteMenuPanel />
        <SiteMenu active="almanac" t={t} href={href} />

        <div className="site-container almanac-container" data-router-wrapper="">
          {children}
        </div>

        <SiteFooter t={t} href={href} locale={locale} path="/meanings/" />
        <AlmanacRuntimeBoot />
      </div>
    </>
  );
}

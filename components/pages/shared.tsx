import type { Locale, Translator } from "@/i18n/core";
import { appBaseUrl, contactEmail } from "@/components/shop/shop-api";
import { LangSwitcher, tx } from "./renderer";

/**
 * Page scaffold shared by all four JSX pages — the blocks that are byte-wise
 * identical across the four legacy markup snapshots (deleted in A3; the DOM
 * parity was verified page by page). Menu active item is the only per-page
 * variation.
 */

export type SharedProps = {
  t: Translator;
  href: (bare: string) => string;
};

export function CaretRight() {
  return (
    <span className="svg svg-caret-right">
      <svg width="7" height="11">
        <use xlinkHref="/static/assets/spritesheet.svg#caret-right" />
      </svg>
    </span>
  );
}

export function SiteHeader({ t, href }: SharedProps) {
  return (
    <div className="site-header">
      <div className="site-header-title">
        <a href={href("/")} className="site-header-logo" title={t("shared.backHomeTitle")}>
          {" "}
          <span className="dp-logo">Tarot Tales</span>{" "}
        </a>
      </div>

      <a href={`${href("/account/")}#pro`} className="site-header-posts">
        {" "}
        <span className="svg svg-caret-left">
          <svg width="6" height="11">
            <use xlinkHref="/static/assets/spritesheet.svg#caret-left" />
          </svg>
        </span>
        {tx(t, " shared.menu.pro")}
      </a>{" "}
      <a href={appBaseUrl()} target="_blank" rel="noopener noreferrer" className="site-header-cases">
        {" "}
        <span className="svg svg-caret-left">
          <svg width="6" height="11">
            <use xlinkHref="/static/assets/spritesheet.svg#caret-left" />
          </svg>
        </span>
        {tx(t, " shared.header.toApp")}
      </a>

      <div className="site-header-controls">
        <a
          href={href("/account/")}
          className="site-header-account"
          title={t("shared.menu.account")}
          aria-label={t("shared.menu.account")}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
          <span className="site-header-account-label">
            {t("shared.menu.account")}
          </span>
        </a>

        <button type="button" className="site-header-button" title={t("shared.menu.open")}>
          <span className="u-visually-hidden">{t("shared.menu.open")}</span>{" "}
          <span className="button-bar button-bar--1" />{" "}
          <span className="button-bar button-bar--2" />{" "}
          <span className="button-bar button-bar--3" />
        </button>

        <button
          type="button"
          className="site-header-theme"
          data-theme-toggle=""
          data-label-twilight={t("shared.theme.twilight")}
          data-label-moonlit={t("shared.theme.moonlit")}
          title={t("shared.theme.toggle")}
          aria-label={t("shared.theme.toggle")}
          aria-pressed="false"
        >
          <svg
            className="tt-theme-icon--twilight"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
          <svg
            className="tt-theme-icon--moonlit"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M12 2v3" />
            <path d="M9 5h6l1 3H8l1-3z" />
            <rect x="7" y="8" width="10" height="10" rx="4" />
            <path d="M12 11v4" />
            <path d="M9 21h6" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function SiteLoader() {
  return (
    <div className="site-loader">
      <div className="site-loader-content">
        <span className="site-loader-sprite" />
        <div className="site-loader-progress">
          <canvas
            className="site-loader-canvas"
            width={212}
            height={212}
            aria-hidden="true"
          />
        </div>
      </div>
    </div>
  );
}

export function SceneRoot() {
  return (
    <div className="scene-root">
      <div className="ruler ruler--top" />
      <div className="ruler ruler--bottom" />
      <div className="ruler ruler--1190" />
      <div className="ruler ruler--1024" />
      <div className="scene-root-inner" />
    </div>
  );
}

export function PageBackdrop({ kind }: { kind: "forest" | "oak" }) {
  return (
    <div
      className={`tt-page-bg tt-page-bg--${kind}`}
      aria-hidden="true"
    />
  );
}

export function PageAurora({ side = "right" }: { side?: "right" | "left" }) {
  return (
    <div
      className={`tt-page-cloud tt-page-cloud--${side}`}
      aria-hidden="true"
    />
  );
}

export function SiteMenuBack() {
  return (
    <>
      <picture className="site-menu-back">
        <source data-srcset="/static/assets/images/menu/background-xxs.png" media="(max-width: 450px)" />
        <source data-srcset="/static/assets/images/menu/background-m.png" media="(max-width: 815px)" />
        <source data-srcset="/static/assets/images/menu/background-l.png" media="(max-width: 1030px)" />
        <img data-src="/static/assets/images/menu/background-xl.png" className="js-lazy" alt="" />
      </picture>
      <div className="site-menu-aurora" aria-hidden="true" />
    </>
  );
}

export function SiteMenuPanel() {
  return <div className="site-menu-panel" />;
}

const MENU_ITEMS = [
  { key: "home", bare: "/", label: "shared.menu.home" },
  { key: "about", bare: "/about/", label: "shared.menu.about" },
  { key: "almanac", bare: "/meanings/", label: "shared.menu.almanac" },
  { key: "contact", bare: "/contact/", label: "shared.menu.contact" },
];

export const MENU_SOCIALS = [
  { href: `mailto:${contactEmail()}`, icon: "twitter", label: "E-mail" },
];

export const FOOTER_SOCIALS = [
  { href: `mailto:${contactEmail()}`, icon: "twitter", label: "@" },
];

export function SocialItem({
  s,
  t,
}: {
  s: { href: string; icon: string; label: string };
  t: Translator;
}) {
  const isMail = s.href.startsWith("mailto:");
  return (
    <li>
      <a href={s.href} {...(isMail ? {} : { target: "_blank", rel: "noopener noreferrer" })}>
        {" "}
        <span className="u-from-mobile">
          {" "}
          <span className={`svg svg-${s.icon}`}>
            <svg width="12" height="12">
              <use xlinkHref={`/static/assets/spritesheet.svg#${s.icon}`} />
            </svg>
          </span>{" "}
        </span>{" "}
        <span className="u-from-desktop">{t(s.label)}</span>{" "}
      </a>
    </li>
  );
}

export function SiteMenu({
  active,
  t,
  href,
}: SharedProps & { active: string | null }) {
  return (
    <div className="site-menu">
      <div className="center">
        <ul className="site-menu-list">
          {MENU_ITEMS.map((item) => (
            <li key={item.key} className="site-menu-item">
              <a href={href(item.bare)} className={active === item.key ? "is-active" : ""}>
                {t(item.label)}
              </a>
            </li>
          ))}
        </ul>

        <div className="site-menu-footer">
          <div className="site-menu-content">
            <p className="site-menu-slogan">{t("shared.footer.slogan")}</p>
            <ul>
              {MENU_SOCIALS.map((s) => (
                <SocialItem key={s.icon} s={s} t={t} />
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

export function CookieBar({ t, href }: SharedProps) {
  return (
    <div className="site-cookie js-cookie">
      <p className="site-cookie__text">
        {tx(t, "shared.cookie.text ")}
        <a href={href("/privacy/")}>{t("shared.cookie.privacy")}</a>.
      </p>

      <div className="site-cookie__buttons">
        <button type="button" className="site-cookie__button js-cookie-accept">{t("shared.cookie.accept")}</button>
        <button type="button" className="site-cookie__button js-cookie-deny">{t("shared.cookie.decline")}</button>
      </div>
    </div>
  );
}



export function SiteFooter({
  t,
  href,
  locale,
  path,
}: SharedProps & { locale: Locale; path: string }) {
  return (
    <div className="site-footer js-in-view">
      <div className="center">
        <div className="site-footer-top">
          <div className="site-footer-block site-footer-block--address appear-fade-up">
            <h3>{t("common.word.silence")} <b>.</b></h3>
          </div>

          <div className="site-footer-block site-footer-block--address appear-fade-up appear-delay--1">
            <h3>{t("common.word.empathy")} <b>.</b></h3>
          </div>

          <div className="site-footer-block site-footer-block--address appear-fade-up appear-delay--2">
            <h3>{t("common.word.care")} <b>.</b></h3>
          </div>

          <div className="site-footer-block site-footer-block--social appear-fade-up appear-delay--3">
            <h2 className="site-footer-title">
              <span className="u-visually-hidden">{t("shared.footer.writeUs")}</span>
              <span className="site-footer-slogan">{t("shared.footer.slogan")}</span>
            </h2>

            <ul>
              {FOOTER_SOCIALS.map((s) => (
                <SocialItem key={s.icon} s={s} t={t} />
              ))}
            </ul>
          </div>
        </div>

        <div className="site-footer-bottom">
          <p className="site-footer-contact appear-fade-up">
            {tx(t, "shared.footer.help ")}
            <a href={`mailto:${contactEmail()}`}>{contactEmail()}</a>
          </p>

          <div className="site-footer-right">
            <p className="site-footer-newsletter appear-fade-up appear-delay--4">
              <a href={href("/meanings/")}>
                {tx(t, "shared.menu.almanac")}
              </a>{" | "}
              <a href={href("/terms/")}>
                {tx(t, "common.terms")}
              </a>{" | "}
              <a href={href("/privacy/")}>
                {tx(t, "common.privacy")}
              </a>{" | "}
              <a href={`${href("/account/")}#pro`}>
                {tx(t, "shared.menu.pro")}
              </a>{" | "}
              <a href={`${href("/account/")}#support`}>
                {tx(t, "common.support")}
              </a>
            </p>

            <div className="site-footer-languages appear-fade-up appear-delay--5">
              {t("shared.footer.language")}
              <LangSwitcher locale={locale} path={path} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

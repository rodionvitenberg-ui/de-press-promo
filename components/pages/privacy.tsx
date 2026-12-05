import { type PageContentProps, type PageModule } from "./renderer";
import {
  CookieBar,
  PageAurora,
  PageBackdrop,
  SceneRoot,
  SiteFooter,
  SiteHeader,
  SiteLoader,
  SiteMenu,
  SiteMenuBack,
  SiteMenuPanel,
} from "./shared";

/**
 * Tarot Tales Privacy Policy — aligned 1:1 with the in-app Privacy Policy
 * (local-first personal context, ≤1024 px JPEG card scans, structured Oracle
 * prompts, optional account & encrypted device migration).
 */
const PRIVACY_SECTIONS = [
  { title: "privacy.tt.s1.title", body: "privacy.tt.s1.body" },
  { title: "privacy.tt.s2.title", body: "privacy.tt.s2.body" },
  { title: "privacy.tt.s3.title", body: "privacy.tt.s3.body" },
  { title: "privacy.tt.s4.title", body: "privacy.tt.s4.body" },
  { title: "privacy.tt.s5.title", body: "privacy.tt.s5.body" },
] as const;

function PrivacyContent({ t, locale, path, href }: PageContentProps) {
  return (
    <div className="site-wrapper">
      <PageBackdrop kind="forest" />
      <PageAurora side="right" />
      <SiteHeader t={t} href={href} />

      <SiteLoader />

      <SceneRoot />

      <SiteMenuBack />

      <SiteMenuPanel />

      <SiteMenu active={null} t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="privacy" role="main">
          <div className="center">
            <header className="privacy-header js-in-view">
              <p className="privacy-headline privacy-headline--blue appear-fade-up">
                {t("privacy.hiddenTitle")}
              </p>
              <h1 className="privacy-title appear-fade-up appear-delay--1">
                {t("common.privacy")}
              </h1>
              <p className="privacy-lead appear-fade-up appear-delay--2">
                {t("privacy.lead")}
              </p>
            </header>

            {PRIVACY_SECTIONS.map((section) => (
              <section className="privacy-section js-in-view" key={section.title}>
                <h2 className="privacy-subtitle appear-fade-up">{t(section.title)}</h2>
                <div className="privacy-text appear-fade-up appear-delay--1">
                  <p>{t(section.body)}</p>
                </div>
              </section>
            ))}

            <section className="privacy-section js-in-view">
              <a href={href("/terms/")} className="privacy-more link link--under">
                {" "}
                <span className="link-label">{t("common.terms")}</span>{" "}
                <span className="link-line" />{" "}
                <span className="link-line--anim" />{" "}
              </a>
            </section>
          </div>
        </main>
      </div>

      <CookieBar t={t} href={href} />

      <SiteFooter t={t} href={href} locale={locale} path={path} />
    </div>
  );
}

export const PAGE_TITLE = "meta.privacy.title";

export default {
  BODY_CLASS: "lock-scroll",
  DATA_THEME: "privacy",
  DATA_PAGE: "privacy",
  PAGE_TITLE,
  Content: PrivacyContent,
} satisfies PageModule;

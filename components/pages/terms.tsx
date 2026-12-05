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

const TERMS_SECTIONS = [
  { title: "terms.s1.title", body: "terms.s1.body" },
  { title: "terms.s2.title", body: "terms.s2.body" },
  { title: "terms.s3.title", body: "terms.s3.body" },
  { title: "terms.s4.title", body: "terms.s4.body" },
  { title: "terms.s5.title", body: "terms.s5.body" },
] as const;

function TermsContent({ t, locale, path, href }: PageContentProps) {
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
                {t("terms.kicker")}
              </p>
              <h1 className="privacy-title appear-fade-up appear-delay--1">
                {t("common.terms")}
              </h1>
              <p className="privacy-lead appear-fade-up appear-delay--2">
                {t("terms.lead")}
              </p>
            </header>

            {TERMS_SECTIONS.map((section) => (
              <section className="privacy-section js-in-view" key={section.title}>
                <h2 className="privacy-subtitle appear-fade-up">{t(section.title)}</h2>
                <div className="privacy-text appear-fade-up appear-delay--1">
                  <p>{t(section.body)}</p>
                </div>
              </section>
            ))}
          </div>
        </main>
      </div>

      <CookieBar t={t} href={href} />

      <SiteFooter t={t} href={href} locale={locale} path={path} />
    </div>
  );
}

export const PAGE_TITLE = "meta.terms.title";

export default {
  BODY_CLASS: "lock-scroll",
  DATA_THEME: "privacy",
  DATA_PAGE: "terms",
  PAGE_TITLE,
  Content: TermsContent,
} satisfies PageModule;

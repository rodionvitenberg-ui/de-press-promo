import { contactEmail } from "@/components/shop/shop-api";
import { Fx, type PageContentProps, type PageModule } from "./renderer";
import {
  SceneRoot,
  SiteFooter,
  SiteHeader,
  SiteLoader,
  SiteMenu,
  SiteMenuBack,
  SiteMenuPanel,
} from "./shared";

/**
 * About — originalized JSX page (was components/legacy/markups/about.ts;
 * the legacy snapshot was deleted in A3 — git history keeps it).
 */

function AboutContent({ t, locale, path, href }: PageContentProps) {
  return (
    <div className="site-wrapper">
      <SiteHeader t={t} href={href} />

      <SiteLoader />

      <SceneRoot />

      <SiteMenuBack />

      <SiteMenuPanel />

      <SiteMenu locale={locale} active="about" t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="about" role="main">
          <picture className="about-background js-in-view appear-fade">
            <source
              data-srcset="/static/assets/images/about/background-xxs.png"
              media="(max-width: 450px)"
            />
            <source
              data-srcset="/static/assets/images/about/background-m.png"
              media="(max-width: 815px)"
            />
            <source
              data-srcset="/static/assets/images/about/background-l.png"
              media="(max-width: 1030px)"
            />
            <img
              data-src="/static/assets/images/about/background-xl.png"
              className="js-lazy"
              alt=""
            />
          </picture>

          <div className="center">
            <header className="about-header about-header--1 js-in-view">
              <h1 className="u-visually-hidden">{t("about.hiddenTitle")}</h1>

              <p className="about-headline about-headline--blue appear-fade-up">
                {t("about.commitment")}
              </p>
              <Fx
                name="about-intro"
                className="about-title about-title--large fx-parent"
                t={t}
              />
            </header>

            <article className="reading-column">
              <p>{t("about.mission")}</p>
              <h2>{t("about.howTitle")}</h2>
              <p>
                {t("about.howText1")} {t("about.howText2")}
              </p>
              <p>{t("about.howText3")}</p>
              <section id="principles">
                <h2>{t("about.invariants")}</h2>
                <p>{t("values.p1.text")}</p>
                <p>{t("values.p5.text")}</p>
                <p>{t("values.p3.text")}</p>
                <a href={href("/privacy/")}>{t("common.privacy")}</a>
              </section>
              <section id="contact">
                <h2>{t("shared.footer.writeUs")}</h2>
                <a href={`mailto:${contactEmail()}`}>{contactEmail()}</a>
              </section>
            </article>
          </div>
        </main>
      </div>

      <SiteFooter t={t} href={href} locale={locale} path={path} />
    </div>
  );
}

export const PAGE_TITLE = "meta.about.title";

export default {
  BODY_CLASS: "lock-scroll",
  DATA_THEME: "about",
  DATA_PAGE: "about",
  PAGE_TITLE,
  Content: AboutContent,
} satisfies PageModule;

import { contactEmail } from "@/components/shop/shop-api";
import { Fx, type PageContentProps, type PageModule } from "./renderer";
import {
  CaretRight,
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

const PRODUCTS = [
  "about.products.noLikes",
  "about.products.noComments",
  "about.products.authorChat",
  "about.products.openTech",
  "about.products.emotionMaps",
  "about.products.antiPanic",
  "about.products.helper",
];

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

            <div className="about-item about-item--1 js-in-view">
              <p className="about-headline appear-fade-up">{t("common.toStart")}</p>
              <p className="about-tagline appear-fade-up appear-delay--2">{t("about.mission")}</p>
            </div>

            <div className="about-item about-item--2 js-in-view">
              <p className="about-title about-title--small appear-fade-up">{t("about.meaningTitle")}</p>
              <div className="about-text typeset appear-fade-up appear-delay--2">
                <p>{t("about.meaningText")}</p>
                <p>
                  {t("about.tired")}
                  <br />
                  {t("about.goodNews")}
                </p>
              </div>
            </div>

            <div className="about-products">
              <ul className="about-products-list">
                {PRODUCTS.map((text) => (
                  <li key={text} className="about-products-item js-in-view appear-fade-right">
                    {t(text)}
                  </li>
                ))}
              </ul>
              <a href={href("/")} className="link link--caret js-in-view">
                <span className="link--caret-text">{t("common.watchHowItWorks")}</span>
                <CaretRight />
              </a>
            </div>

            <header id="principles" className="about-header about-header--2 js-in-view">
              <h2 className="u-visually-hidden">{t("about.invariants")}</h2>

              <p className="about-headline appear-fade-up">{t("about.decidedTitle")}</p>
              <Fx name="about-swagger" className="about-title fx-parent" t={t} />
            </header>

            <div className="about-item about-item--3 js-in-view appear-fade-up">
              <div className="about-text typeset">
                <p>{t("about.tableIntro")}</p>
              </div>
            </div>

            <div className="about-item about-item--4 js-in-view">
              <p className="about-headline appear-fade-up">{t("about.invariants")}</p>
              <p className="about-tagline appear-fade-up appear-delay--2">{t("values.p3.text")}</p>
            </div>

            <div className="about-item about-item--5 js-in-view">
              <h2 className="about-title about-title--small appear-fade-up">{t("privacy.storedTitle")}</h2>
              <div className="about-text typeset appear-fade-up appear-delay--2">
                <p>{t("values.p1.text")}</p>
                <p>{t("values.p5.text")}</p>
                <p><a href={href("/privacy/")}>{t("common.privacy")}</a></p>
              </div>
            </div>

            <div className="about-item about-item--6 js-in-view appear-fade-up">
              <h2 className="about-title about-title--small appear-fade-up">{t("about.howTitle")}</h2>
              <div className="about-text typeset appear-fade-up appear-delay--2">
                <p>{t("about.howText1")}</p>
                <p>{t("about.howText2")}</p>
                <p>{t("about.howText3")}</p>
              </div>
            </div>

            <section id="contact" className="about-item about-item--7 js-in-view appear-fade-up">
              <h2 className="about-title about-title--small">{t("shared.footer.writeUs")}</h2>
              <div className="about-text typeset">
                <a href={`mailto:${contactEmail()}`}>{contactEmail()}</a>
              </div>
            </section>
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

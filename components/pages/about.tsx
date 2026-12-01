import { Fx, type PageContentProps, type PageModule } from "./renderer";
import {
  CaretRight,
  CookieBar,
  SceneRoot,
  SiteFooter,
  SiteHeader,
  SiteLoader,
  SiteMenu,
  SiteMenuBack,
  SiteMenuPanel,
} from "./shared";
import type { Translator } from "@/i18n/core";

/**
 * About — consolidated ABOUT + VALUES page.
 * Preserves the promo site's editorial pacing, .about-* and .values-* styling,
 * 3D island (ABOUT_STATE), and .js-in-view reveals without spreading thin across
 * two separate pages. Legacy /values/ 308-redirects to /about/#values.
 */

const PRODUCTS: string[] = [
  "about.products.noLikes",
  "about.products.noComments",
  "about.products.authorChat",
  "about.products.openTech",
  "about.products.emotionMaps",
  "about.products.antiPanic",
  "about.products.helper",
];

type PrincipleItem = {
  n: number;
  title: string[];
  text: string[];
};

const PRINCIPLES: PrincipleItem[] = [
  {
    n: 1,
    title: ["values.p1.title1", "values.p1.title2", "values.p1.title3"],
    text: ["values.p1.text"],
  },
  {
    n: 2,
    title: ["values.p2.title1", "values.p2.title2", "values.p2.title3"],
    text: ["values.p2.text"],
  },
  {
    n: 3,
    title: ["values.p3.title1", "values.p3.title2", "values.p3.title3"],
    text: ["values.p3.text"],
  },
  {
    n: 4,
    title: ["values.p4.title1", "values.p4.title2"],
    text: ["values.p4.text"],
  },
  {
    n: 5,
    title: ["values.p5.title1", "values.p5.title2"],
    text: ["values.p5.text"],
  },
  {
    n: 6,
    title: ["values.p6.title1", "values.p6.title2", "values.p6.title3"],
    text: ["values.p6.text"],
  },
  {
    n: 7,
    title: ["values.p7.title1", "values.p7.title2"],
    text: ["values.p7.text"],
  },
  {
    n: 8,
    title: ["values.p8.title1", "values.p8.title2"],
    text: ["values.p8.text"],
  },
  {
    n: 9,
    title: ["values.p9.title1", "values.p9.title2"],
    text: ["values.p9.text1", "values.p9.text2"],
  },
  {
    n: 10,
    title: ["values.hear.title1", "values.hear.title2"],
    text: ["values.hear.text"],
  },
];

function CaretLink({
  bare,
  label,
  href,
  t,
  className,
}: {
  bare: string;
  label: string;
  href: (bare: string) => string;
  t: Translator;
  className: string;
}) {
  const [pathPart, hashPart] = bare.split("#");
  const resolved = hashPart ? `${href(pathPart)}#${hashPart}` : href(pathPart);
  return (
    <a href={resolved} className={className}>
      {" "}
      <span className="link--caret-text">{t(label)}</span>{" "}
      <CaretRight />{" "}
    </a>
  );
}

function AboutContent({ t, locale, path, href }: PageContentProps) {
  return (
    <div className="site-wrapper">
      <SiteHeader t={t} href={href} />

      <SiteLoader />

      <SceneRoot />

      <SiteMenuBack />

      <SiteMenuPanel />

      <SiteMenu active="about" t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="about" role="main">
          <picture className="about-background js-in-view appear-fade">
            <source data-srcset="/static/assets/images/about/background-xxs.png" media="(max-width: 450px)" />
            <source data-srcset="/static/assets/images/about/background-m.png" media="(max-width: 815px)" />
            <source data-srcset="/static/assets/images/about/background-l.png" media="(max-width: 1030px)" />
            <img data-src="/static/assets/images/about/background-xl.png" className="js-lazy" alt="" />
          </picture>

          <div className="center">
            <header className="about-header about-header--1 js-in-view">
              <h1 className="u-visually-hidden">{t("about.hiddenTitle")}</h1>

              <p className="about-headline about-headline--blue appear-fade-up">{t("about.commitment")}</p>
              <Fx name="about-intro" className="about-title about-title--large fx-parent" t={t} />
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
              <CaretLink bare="/meanings/" label="shared.menu.almanac" href={href} t={t} className="link link--caret js-in-view" />
            </div>

            <header className="about-header about-header--2 js-in-view">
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
              <p className="about-headline appear-fade-up">{t("common.toStart")}</p>
              <p className="about-tagline appear-fade-up appear-delay--2">{t("about.goal")}</p>
            </div>

            <div className="about-item about-item--6 js-in-view appear-fade-up">
              <h2 className="about-title about-title--small appear-fade-up">{t("about.howTitle")}</h2>
              <div className="about-text typeset appear-fade-up appear-delay--2">
                <p>{t("about.howText1")}</p>
                <p>{t("about.howText2")}</p>
                <p>{t("about.howText3")}</p>
              </div>
            </div>

            <section id="values" className="about-values js-in-view">
              <header className="about-values-header">
                <p className="about-headline about-headline--blue appear-fade-up">
                  {t("values.believe")}
                </p>
                <h2 className="about-values-title appear-fade-up appear-delay--1">
                  {t("shared.menu.values")}
                </h2>
                <p className="about-values-lead appear-fade-up appear-delay--2">
                  {t("values.intro")}
                </p>
              </header>

              <div className="about-values-grid">
                {PRINCIPLES.map((item) => {
                  const titleParts = item.title
                    .map((seg) => t(seg).trim())
                    .filter(Boolean);
                  const textParts = item.text
                    .map((seg) => t(seg).trim())
                    .filter(Boolean);
                  return (
                    <article
                      key={item.n}
                      className="about-value-card appear-fade-up"
                    >
                      <p className="about-value-index">
                        {String(item.n).padStart(2, "0")} /
                      </p>
                      <h3 className="about-value-title">
                        {titleParts.join(" ")}
                      </h3>
                      <p className="about-value-text">
                        {textParts.join(" ")}
                      </p>
                    </article>
                  );
                })}
              </div>

              <div className="about-values-cta">
                <CaretLink
                  bare="/account/#pro"
                  label="shared.menu.pro"
                  href={href}
                  t={t}
                  className="link link--caret"
                />
                <CaretLink
                  bare="/account/#support"
                  label="values.helpLink"
                  href={href}
                  t={t}
                  className="link link--caret"
                />
              </div>
            </section>
          </div>
        </main>
      </div>

      <CookieBar t={t} href={href} />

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

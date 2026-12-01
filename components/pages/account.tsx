import { type PageContentProps, type PageModule } from "./renderer";
import {
  CookieBar,
  SceneRoot,
  SiteFooter,
  SiteHeader,
  SiteLoader,
  SiteMenu,
  SiteMenuBack,
  SiteMenuPanel,
} from "./shared";
import AccountClient from "@/components/shop/AccountClient";

function AccountContent({ t, locale, path, href }: PageContentProps) {
  return (
    <div className="site-wrapper">
      <SiteHeader t={t} href={href} />

      <SiteLoader />

      <SceneRoot />

      <SiteMenuBack />

      <SiteMenuPanel />

      <SiteMenu active="account" t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="account" role="main">
          <div className="center">
            <header className="shop-header js-in-view">
              <p className="shop-headline shop-headline--blue appear-fade-up">
                {t("account.kicker")}
              </p>
              <h1 className="shop-title appear-fade-up appear-delay--1">
                {t("account.title")}
              </h1>
              <p className="shop-lead appear-fade-up appear-delay--2">
                {t("account.lead")}
              </p>
            </header>

            <AccountClient
              labels={{
                signedInAs: t("account.signedInAs"),
                signOut: t("shop.account.signOut"),
                emailTitle: t("shop.auth.title"),
                emailHint: t("shop.auth.hint"),
                emailPlaceholder: t("shop.auth.emailPlaceholder"),
                sendCode: t("shop.auth.sendCode"),
                codePlaceholder: t("shop.auth.codePlaceholder"),
                verifyCode: t("shop.auth.verifyCode"),
                devCodeHint: t("shop.auth.devCodeHint"),
                backToEmail: t("shop.auth.back"),
                libraryTitle: t("account.libraryTitle"),
                libraryEmpty: t("account.libraryEmpty"),
                goToShop: t("account.goToShop"),
                openInApp: t("shop.action.openInApp"),
                ownedBadge: t("shop.badge.owned"),
                loading: t("shop.state.loading"),
                processing: t("shop.state.processing"),
              }}
            />
          </div>
        </main>
      </div>

      <CookieBar t={t} href={href} />

      <SiteFooter t={t} href={href} locale={locale} path={path} />
    </div>
  );
}

export const PAGE_TITLE = "meta.account.title";

export default {
  BODY_CLASS: "lock-scroll",
  DATA_THEME: "account",
  DATA_PAGE: "account",
  PAGE_TITLE,
  Content: AccountContent,
} satisfies PageModule;

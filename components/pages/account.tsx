import { type PageContentProps, type PageModule } from "./renderer";
import {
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

      <SiteMenu locale={locale} active="account" t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="account" role="main">
          <div className="center">
            <header className="shop-header js-in-view">
              <h1 className="shop-title appear-fade-up appear-delay--1">
                {t("account.libraryTitle")}
              </h1>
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
                retry: t("shop.action.retry"),
                offline: t("shop.state.offline"),
                loading: t("shop.state.loading"),
                processing: t("shop.state.processing"),
              }}
            />
          </div>
        </main>
      </div>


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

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
import ShopClient from "@/components/shop/ShopClient";

function ShopContent({ t, locale, path, href }: PageContentProps) {
  return (
    <div className="site-wrapper">
      <SiteHeader t={t} href={href} />

      <SiteLoader />

      <SceneRoot />

      <SiteMenuBack />

      <SiteMenuPanel />

      <SiteMenu active="shop" t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="shop" role="main">
          <div className="center">
            <header className="shop-header js-in-view">
              <p className="shop-headline shop-headline--blue appear-fade-up">
                {t("shop.kicker")}
              </p>
              <h1 className="shop-title appear-fade-up appear-delay--1">
                {t("shop.title")}
              </h1>
              <p className="shop-lead appear-fade-up appear-delay--2">
                {t("shop.lead")}
              </p>
            </header>

            <ShopClient
              labels={{
                accountSignIn: t("shop.account.signIn"),
                accountSignOut: t("shop.account.signOut"),
                accountLink: t("shared.menu.account"),
                filterAll: t("shop.filter.all"),
                filterTarot: t("shop.filter.tarot"),
                filterLenormand: t("shop.filter.lenormand"),
                filterRunes: t("shop.filter.runes"),
                filterOwned: t("shop.filter.owned"),
                ownedBadge: t("shop.badge.owned"),
                giftBadge: t("shop.badge.gift"),
                featuredBadge: t("shop.badge.featured"),
                freeLabel: t("shop.price.free"),
                claimGift: t("shop.action.claimGift"),
                buyAction: t("shop.action.buy"),
                openInApp: t("shop.action.openInApp"),
                detailsAction: t("shop.action.details"),
                loading: t("shop.state.loading"),
                emptyCatalog: t("shop.state.empty"),
                offlineError: t("shop.state.offline"),
                retry: t("shop.action.retry"),
                emailTitle: t("shop.auth.title"),
                emailHint: t("shop.auth.hint"),
                emailPlaceholder: t("shop.auth.emailPlaceholder"),
                sendCode: t("shop.auth.sendCode"),
                codePlaceholder: t("shop.auth.codePlaceholder"),
                verifyCode: t("shop.auth.verifyCode"),
                devCodeHint: t("shop.auth.devCodeHint"),
                backToEmail: t("shop.auth.back"),
                close: t("shop.action.close"),
                previewsTitle: t("shop.detail.previews"),
                artistLabel: t("shop.detail.artist"),
                licenseLabel: t("shop.detail.license"),
                sizeLabel: t("shop.detail.size"),
                versionLabel: t("shop.detail.version"),
                sandboxTitle: t("shop.sandbox.title"),
                sandboxHint: t("shop.sandbox.hint"),
                sandboxConfirm: t("shop.sandbox.confirm"),
                sandboxCancel: t("shop.sandbox.cancel"),
                paymentSuccessTitle: t("shop.success.title"),
                paymentSuccessText: t("shop.success.text"),
                returnToApp: t("shop.success.returnToApp"),
                processing: t("shop.state.processing"),
                cardsCount: t("shop.unit.cards"),
                runesCount: t("shop.unit.runes"),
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

export const PAGE_TITLE = "meta.shop.title";

export default {
  BODY_CLASS: "lock-scroll",
  DATA_THEME: "shop",
  DATA_PAGE: "shop",
  PAGE_TITLE,
  Content: ShopContent,
} satisfies PageModule;

import type { Metadata } from "next";
import { SEO_MEANINGS } from "../../lib/seo-meanings";
import AlmanacCatalogClient, {
  type AlmanacCatalogLabels,
} from "@/components/almanac/AlmanacCatalogClient";
import type { ShopLabels } from "@/components/shop/ShopClient";
import { appBaseUrl } from "@/components/shop/shop-api";
import { getTranslator } from "@/i18n";
import { getRequestLocale } from "@/lib/server-locale";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "Collections & Shop — Tarot, Lenormand & Runes | Tarot Tales",
  description:
    "Explore grounded, non-fatalistic psychological meanings for all 78 Tarot cards, 36 Petit Lenormand cards, and 24 Elder Futhark Runes, plus digital decks in the Tarot Tales Shop.",
  alternates: {
    canonical: `${SITE_URL}/meanings/`,
  },
};

export default async function MeaningsIndexPage() {
  const locale = await getRequestLocale();
  const t = getTranslator(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tarot Tales Collections & Shop — 138 Card & Rune Meanings",
    url: `${SITE_URL}/meanings/`,
    description:
      "Psychological, non-fatalistic meanings for 78 Tarot cards, 36 Lenormand cards, and 24 Elder Futhark Runes, plus digital deck packs.",
  };

  const almanacLabels: AlmanacCatalogLabels = {
    tabCollections: t("almanac.mode.collections"),
    tabShop: t("almanac.mode.shop"),
    systemAll: t("almanac.system.all"),
    systemTarot: t("almanac.system.tarot"),
    systemLenormand: t("almanac.system.lenormand"),
    systemRunes: t("almanac.system.runes"),
    deckTarot: t("almanac.deck.tarot"),
    deckRunes: t("almanac.deck.runes"),
    deckLenormand: t("almanac.deck.lenormand"),
    elementFire: t("almanac.element.fire"),
    elementWater: t("almanac.element.water"),
    elementAir: t("almanac.element.air"),
    elementEarth: t("almanac.element.earth"),
    searchPlaceholder: t("almanac.searchPlaceholder"),
    allGroup: t("almanac.allGroup"),
    empty: t("almanac.empty"),
    resetFilters: t("almanac.resetFilters"),
    tarotTitle: t("almanac.section.tarotTitle"),
    tarotSub: t("almanac.section.tarotSub"),
    lenormandTitle: t("almanac.section.lenormandTitle"),
    lenormandSub: t("almanac.section.lenormandSub"),
    runesTitle: t("almanac.section.runesTitle"),
    runesSub: t("almanac.section.runesSub"),
  };

  const shopLabels: ShopLabels = {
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
  };

  return (
    <main className="almanac-main" role="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="almanac-wrap">
        <header className="almanac-hero">
          <div className="almanac-hero-copy">
            <p className="almanac-kicker">{t("almanac.kicker")}</p>
            <h1 className="almanac-h1">{t("almanac.title")}</h1>
            <p className="almanac-lead">{t("almanac.lead")}</p>
          </div>
          <div className="almanac-hero-actions">
            <a
              href={`${appBaseUrl()}/?startapp=table`}
              target="_blank"
              rel="noopener noreferrer"
              className="almanac-cta-primary"
            >
              {t("almanac.ctaSpread")}
            </a>
            <a href="/account/#pro" className="almanac-cta-ghost">
              {t("almanac.ctaPro")}
            </a>
          </div>
        </header>

        <AlmanacCatalogClient
          entries={SEO_MEANINGS}
          locale={locale}
          labels={almanacLabels}
          shopLabels={shopLabels}
        />
      </div>
    </main>
  );
}

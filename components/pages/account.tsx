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
import AccountClient from "@/components/shop/AccountClient";
import ProCheckoutClient from "@/components/shop/ProCheckoutClient";

/**
 * Consolidated Account Hub (`/account/`):
 *   1. `#account` — Email sign-in, active account status & owned decks library
 *   2. `#pro`     — Live Subscriptions (PRO Early / Monthly / Annual) synced with app/backend SSOT
 *   3. `#support` — Voluntary 0%-fee crypto support (Solana & EVM with QR/copy)
 *
 * Legacy `/pro/` and `/support/` 308-redirect here preserving query params and anchors.
 */

const MANIFEST = [
  "support.manifest.noFee",
  "support.manifest.noSubscription",
  "support.manifest.noMonetize",
];

const GATEWAYS = [
  {
    id: "solana",
    name: "support.gateway.solana.name",
    text: "support.gateway.solana.text",
  },
  {
    id: "evm",
    name: "support.gateway.evm.name",
    text: "support.gateway.evm.text",
  },
] as const;

const GATEWAY_ADDRESSES: Record<(typeof GATEWAYS)[number]["id"], string> = {
  solana: "7oF9eiHf9vYAeEPyQsVoMYhvoq4tt7cuLM2yMXt9yWpu",
  evm: "0x9f74cee66919224cb5d7c91cbbdbb44b7c3ef1e8",
};

function shortAddress(address: string): string {
  const head = address.startsWith("0x")
    ? address.slice(0, 6)
    : address.slice(0, 4);
  return `${head}…${address.slice(-4)}`;
}

function QrIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      width="16"
      height="16"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M1 1h5.5v5.5H1V1zm1.75 1.75v2h2v-2h-2zM9.5 1H15v5.5H9.5V1zm1.75 1.75v2h2v-2h-2zM1 9.5h5.5V15H1V9.5zm1.75 1.75v2h2v-2h-2zM9.5 9.5h2v2h-2v-2zm3.75 0H15V11h-1.75V9.5zM9.5 13.25H11V15H9.5v-1.75zm3.75 0H15V15h-1.75v-1.75z"
      />
    </svg>
  );
}

function AccountContent({ t, locale, path, href }: PageContentProps) {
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

              <nav className="account-hub-nav appear-fade-up appear-delay--2" aria-label={t("account.title")}>
                <a href="#account" className="account-hub-pill">
                  {t("account.tab.profile")}
                </a>
                <a href="#pro" className="account-hub-pill">
                  {t("account.tab.subscriptions")}
                </a>
                <a href="#support" className="account-hub-pill">
                  {t("account.tab.support")}
                </a>
              </nav>
            </header>

            <section id="account" className="account-hub-section">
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
            </section>

            <section id="pro" className="account-hub-section account-hub-section--pro js-in-view">
              <header className="account-hub-section-head">
                <p className="shop-headline shop-headline--blue appear-fade-up">
                  {t("pro.kicker")}
                </p>
                <h2 className="account-hub-heading appear-fade-up appear-delay--1">
                  {t("pro.title")}
                </h2>
                <p className="account-hub-lead appear-fade-up appear-delay--2">
                  {t("pro.lead")}
                </p>
              </header>

              <ProCheckoutClient
                locale={locale}
                labels={{
                  manifesto: t("pro.manifesto"),
                  evolvingNote: t("pro.evolvingNote"),
                  earlyBadge: t("pro.earlyBadge"),
                  slotsRemaining: t("pro.slotsRemaining"),
                  monthlyTitle: t("pro.proMonthlyTitle"),
                  monthlyPeriod: t("pro.proMonthlyPeriod"),
                  monthlyBadge: t("pro.proMonthlyBadge"),
                  annualTitle: t("pro.annualTitle"),
                  annualPeriod: t("pro.annualPeriod"),
                  annualBadge: t("pro.annualBadge"),
                  tierFree: t("pro.tier.free"),
                  tierPro: t("pro.tier.pro"),
                  matrixFeature: t("pro.matrix.feature"),
                  matrixCore: t("pro.matrix.core"),
                  matrixCoreVal: t("pro.matrix.coreVal"),
                  matrixSpreads: t("pro.matrix.spreads"),
                  matrixSpreadsFree: t("pro.matrix.spreadsFree"),
                  matrixSpreadsAll: t("pro.matrix.spreadsAll"),
                  matrixCustomSpreads: t("pro.matrix.customSpreads"),
                  matrixSynastry: t("pro.matrix.synastry"),
                  matrixNatal: t("pro.matrix.natal"),
                  matrixUnlimited: t("pro.matrix.unlimited"),
                  matrixReadings: t("pro.matrix.readings"),
                  matrixInsights: t("pro.matrix.insights"),
                  matrixVoice: t("pro.matrix.voice"),
                  matrixIncluded: t("pro.matrix.included"),
                  matrixLocked: t("pro.matrix.locked"),
                  emailLabel: t("pro.emailLabel"),
                  emailPlaceholder: t("pro.emailPlaceholder"),
                  emailHelp: t("pro.emailHelp"),
                  assetLabel: t("pro.assetLabel"),
                  assetUsdc: t("pro.assetUsdc"),
                  assetSol: t("pro.assetSol"),
                  paymentMethodLabel: t("pro.paymentMethod"),
                  startCheckout: t("pro.startCheckout"),
                  processing: t("pro.processing"),
                  stepSendTitle: t("pro.stepSendTitle"),
                  walletLabel: t("pro.walletLabel"),
                  copyWallet: t("pro.copyWallet"),
                  copiedWallet: t("pro.copiedWallet"),
                  amountLabel: t("pro.amountLabel"),
                  memoLabel: t("pro.memoLabel"),
                  txLabel: t("pro.txLabel"),
                  txPlaceholder: t("pro.txPlaceholder"),
                  verifyAction: t("pro.verifyAction"),
                  changeOrder: t("pro.changeOrder"),
                  successTitle: t("pro.successTitle"),
                  receiptLabel: t("pro.receiptLabel"),
                  slotLabel: t("pro.slotLabel"),
                  receiptEmailed: t("pro.receiptEmailed"),
                  howtoTitle: t("pro.howtoTitle"),
                  howtoSteps: t("pro.howtoSteps"),
                  openWebApp: t("pro.openWebApp"),
                  downloadApk: t("pro.downloadApk"),
                  supportLinkLabel: t("common.support"),
                  termsLabel: t("common.terms"),
                  privacyLabel: t("common.privacy"),
                  invalidEmail: t("pro.invalidEmail"),
                  invalidTx: t("pro.invalidTx"),
                  railCard: t("pro.rail.card"),
                  railLava: t("pro.rail.lava"),
                  checkoutError: t("pro.checkoutError"),
                  confirmingTitle: t("pro.confirmingTitle"),
                  confirmingBody: t("pro.confirmingBody"),
                  copyReceipt: t("pro.copyReceipt"),
                  saveReceiptHint: t("pro.saveReceiptHint"),
                  openWallet: t("pro.openWallet"),
                  copyAmount: t("pro.copyAmount"),
                  copyMemo: t("pro.copyMemo"),
                }}
              />
            </section>

            <section id="support" className="account-hub-section account-hub-section--support js-in-view">
              <header className="account-hub-section-head">
                <p className="support-headline support-headline--blue appear-fade-up">
                  {t("support.hiddenTitle")}
                </p>
                <h2 className="account-hub-heading appear-fade-up appear-delay--1">
                  {t("support.title")}
                </h2>
                <p className="account-hub-lead appear-fade-up appear-delay--2">
                  {t("support.lead")}
                </p>
              </header>

              <div className="support-section">
                <h3 className="support-subtitle appear-fade-up">
                  {t("support.manifestTitle")}
                </h3>
                <ul className="support-list appear-fade-up appear-delay--1">
                  {MANIFEST.map((item) => (
                    <li key={item}>{t(item)}</li>
                  ))}
                </ul>
              </div>

              <div className="support-section">
                <h3 className="support-subtitle appear-fade-up">
                  {t("support.treasuryTitle")}
                </h3>

                <div className="account-wallets-grid">
                  {GATEWAYS.map((gateway) => {
                    const address = GATEWAY_ADDRESSES[gateway.id];
                    return (
                      <div
                        className="support-wallet appear-fade-up appear-delay--1"
                        key={gateway.id}
                        data-address={address}
                      >
                        <h4 className="support-wallet-name">{t(gateway.name)}</h4>
                        <p className="support-wallet-text">{t(gateway.text)}</p>

                        <p className="support-wallet-address">
                          <span aria-hidden="true">{shortAddress(address)}</span>
                          <span className="u-visually-hidden">{address}</span>
                        </p>

                        <div className="support-wallet-actions">
                          <button
                            type="button"
                            className="support-wallet-copy js-support-copy"
                            data-copied={t("support.gateway.copied")}
                          >
                            <span className="support-wallet-copy-label">
                              {t("support.gateway.copy")}
                            </span>
                          </button>

                          <span className="support-wallet-qr-wrap">
                            <button
                              type="button"
                              className="support-wallet-qr js-support-qr"
                              aria-expanded="false"
                              aria-label={t("support.gateway.qr")}
                            >
                              <QrIcon />
                            </button>

                            <span className="support-wallet-qr-pop" hidden>
                              <picture>
                                <img
                                  src={`/static/assets/images/support/qr-${gateway.id}.svg`}
                                  alt=""
                                  width={168}
                                  height={168}
                                  loading="lazy"
                                />
                              </picture>
                            </span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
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

export const PAGE_TITLE = "meta.account.title";

export default {
  BODY_CLASS: "lock-scroll",
  DATA_THEME: "account",
  DATA_PAGE: "account",
  PAGE_TITLE,
  Content: AccountContent,
} satisfies PageModule;

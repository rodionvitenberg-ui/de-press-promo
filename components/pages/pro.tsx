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
import ProCheckoutClient from "@/components/shop/ProCheckoutClient";

function ProContent({ t, locale, path, href }: PageContentProps) {
  return (
    <div className="site-wrapper">
      <SiteHeader t={t} href={href} />

      <SiteLoader />

      <SceneRoot />

      <SiteMenuBack />

      <SiteMenuPanel />

      <SiteMenu active="pro" t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="shop" role="main">
          <div className="center">
            <header className="shop-header js-in-view">
              <p className="shop-headline shop-headline--blue appear-fade-up">
                {t("pro.kicker")}
              </p>
              <h1 className="shop-title appear-fade-up appear-delay--1">
                {t("pro.title")}
              </h1>
              <p className="shop-lead appear-fade-up appear-delay--2">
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
          </div>
        </main>
      </div>

      <CookieBar t={t} href={href} />

      <SiteFooter t={t} href={href} locale={locale} path={path} />
    </div>
  );
}

export const PAGE_TITLE = "meta.pro.title";

export default {
  BODY_CLASS: "lock-scroll",
  DATA_THEME: "shop",
  DATA_PAGE: "pro",
  PAGE_TITLE,
  Content: ProContent,
} satisfies PageModule;

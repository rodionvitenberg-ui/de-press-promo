import { SupportOptions } from "./support";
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
import ProCheckoutClient from "@/components/shop/ProCheckoutClient";

function ProContent({ t, locale, path, href }: PageContentProps) {
  return (
    <div className="site-wrapper">
      <SiteHeader t={t} href={href} />

      <SiteLoader />

      <SceneRoot />

      <SiteMenuBack />

      <SiteMenuPanel />

      <SiteMenu locale={locale} active="pro" t={t} href={href} />

      <div className="site-container" data-router-wrapper="">
        <main data-router-view="shop" role="main">
          <div className="center">
            <header className="shop-header js-in-view">
              <h1 className="shop-title appear-fade-up appear-delay--1">
                {t("pro.title")}
              </h1>
              <p className="shop-lead appear-fade-up appear-delay--2">
                {t("pro.lead")}
              </p>
            </header>

            <ProCheckoutClient locale={locale}
              labels={{
                lifetime: t("pro.lifetime"),
                next: t("pro.continue"),
                method: t("pro.method"),
                retry: t("shop.action.retry"),
                copy: t("pro.copy"),
                waiting: t("pro.processing"),
                pending: t("pro.pending"),
                saveReceipt: t("pro.saveReceipt"),
                offline: t("pro.unavailable"),


                monthlyTitle: t("pro.monthlyTitle"),


                annualTitle: t("pro.annualTitle"),


                emailLabel: t("pro.emailLabel"),
                emailPlaceholder: t("pro.emailPlaceholder"),
                emailHelp: t("pro.emailHelp"),
                assetLabel: t("pro.assetLabel"),
                assetUsdc: t("pro.assetUsdc"),
                assetSol: t("pro.assetSol"),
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
              }}
            />
            <SupportOptions t={t} />
          </div>
        </main>
      </div>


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

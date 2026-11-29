import type { Metadata } from "next";
import { notFound } from "next/navigation";
import account from "@/components/pages/account";
import { renderPage } from "@/components/pages/renderer";
import { getTranslator, isLocale, LOCALES } from "@/i18n";

type Props = { params: Promise<{ lang: string }> };

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getTranslator(lang);
  return {
    robots: { index: false, follow: true },
    title: t(account.PAGE_TITLE),
    description: t("meta.account.description"),
  };
}

export default async function LocalizedAccountPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return renderPage(account, { locale: lang, path: "/account/" });
}

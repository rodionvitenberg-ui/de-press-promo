import type { Metadata } from "next";
import { notFound } from "next/navigation";
import proPage from "@/components/pages/pro";
import { renderPage } from "@/components/pages/renderer";
import { getTranslator, isLocale, LOCALES } from "@/i18n";

type Props = { params: Promise<{ lang: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getTranslator(lang);
  return {
    title: t(proPage.PAGE_TITLE),
    description: t("meta.pro.description"),
  };
}

export default async function LocalizedProPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return renderPage(proPage, { locale: lang, path: "/pro/" });
}

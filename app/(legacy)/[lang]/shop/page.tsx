import type { Metadata } from "next";
import { notFound } from "next/navigation";
import shop from "@/components/pages/shop";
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
    title: t(shop.PAGE_TITLE),
    description: t("meta.shop.description"),
  };
}

export default async function LocalizedShopPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return renderPage(shop, { locale: lang, path: "/shop/" });
}

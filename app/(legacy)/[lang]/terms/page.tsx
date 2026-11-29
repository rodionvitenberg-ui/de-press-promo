import type { Metadata } from "next";
import { notFound } from "next/navigation";
import termsPage from "@/components/pages/terms";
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
    title: t(termsPage.PAGE_TITLE),
    description: t("meta.terms.description"),
  };
}

export default async function LocalizedTermsPage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return renderPage(termsPage, { locale: lang, path: "/terms/" });
}

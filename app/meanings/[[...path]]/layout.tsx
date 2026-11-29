import { getTranslator } from "@/i18n";
import {
  SiteHeader,
  SiteMenu,
  SiteMenuBack,
  SiteMenuPanel,
} from "@/components/pages/shared";
import ReaderNavigation from "@/components/runtime/ReaderNavigation";
import type { ReactNode } from "react";
import { SiteDocument } from "@/components/SiteDocument";
export { metadata } from "@/components/SiteDocument";

export default async function AlmanacLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ path?: string[] }>;
}) {
  const { path } = await params;
  const locale = path?.[0] === "ru" ? "ru" : "en";
  const t = getTranslator(locale);
  const href = (route: string) => route;
  return (
    <SiteDocument lang={locale}>
      <link rel="stylesheet" href="/static/css/main.css" />
      <link rel="stylesheet" href="/static/css/depress.css" />
      <SiteHeader t={t} href={href} />
      <SiteMenuBack />
      <SiteMenuPanel />
      <SiteMenu locale={locale} active="almanac" t={t} href={href} />
      <ReaderNavigation />
      {children}
    </SiteDocument>
  );
}

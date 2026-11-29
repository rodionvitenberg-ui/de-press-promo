import { getTranslator } from "@/i18n";
import {
  SiteHeader,
  SiteMenu,
  SiteMenuBack,
  SiteMenuPanel,
} from "@/components/pages/shared";
import ReaderNavigation from "@/components/runtime/ReaderNavigation";
import type { ReactNode } from "react";
import { LegacyShell } from "@/app/legacy-shell";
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
      <LegacyShell>
        <SiteHeader t={t} href={href} />
        <SiteMenuBack />
        <SiteMenuPanel />
        <SiteMenu locale={locale} active="almanac" t={t} href={href} />
        <ReaderNavigation />
        {children}
      </LegacyShell>
    </SiteDocument>
  );
}

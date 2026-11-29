import type { ReactNode } from "react";
import { LegacyShell } from "../../legacy-shell";
import { SiteDocument } from "@/components/SiteDocument";
import { isLocale } from "@/i18n/core";
export { metadata } from "@/components/SiteDocument";

export default async function LegacyLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  return (
    <SiteDocument lang={isLocale(lang) ? lang : "en"}>
      <LegacyShell>{children}</LegacyShell>
    </SiteDocument>
  );
}

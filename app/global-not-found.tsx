import type { Metadata, Viewport } from "next";
import { DEFAULT_LOCALE, getTranslator } from "@/i18n";
import NotFoundClient from "@/components/pages/not-found-client";
import { LegacyShell } from "./legacy-shell";

/**
 * Global 404 (experimental.globalNotFound) — served directly at the routing
 * level for every URL that matches no route, as a full prerendered HTML
 * document. Unlike app/not-found.tsx (route-level notFound()), this file
 * bypasses all layouts and must render its own <html>/<body> — so the legacy
 * shell (styles, page curtain, boot-state script) is included explicitly.
 * URLs carry no locale segment: the document prerenders in the fallback
 * locale and the visitor's locale is resolved by the client wrapper
 * (components/pages/not-found-client.tsx) under the loader cover.
 */

const t = getTranslator(DEFAULT_LOCALE);

export const viewport: Viewport = {
  themeColor: "#0C101B",
};

export const metadata: Metadata = {
  title: t("meta.notfound.title"),
  description: t("meta.notfound.description"),
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: [{ url: "/apple-touch-icon.png", sizes: "192x192", type: "image/png" }],
  },
};

export default function GlobalNotFound() {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <LegacyShell>
          <NotFoundClient />
        </LegacyShell>
      </body>
    </html>
  );
}

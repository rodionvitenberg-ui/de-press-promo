import type { Metadata } from "next";
import type { ReactNode } from "react";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tarot Tree — AI Tarot, Runes, Lenormand & Astral",
    template: "%s",
  },
  description:
    "Your personal space for Tarot, Runes, Lenormand, physical card scanning, AI Oracle synthesis, and Natal Charts — private, offline-first, no account required to begin.",
  openGraph: {
    type: "website",
    siteName: "Tarot Tree",
    title: "Tarot Tree — AI Tarot, Runes, Lenormand & Astral",
    description:
      "Scan real Tarot spreads with your camera, explore tactile 3D digital readings, chat with the AI Oracle, and map natal charts & synastry.",
    url: SITE_URL,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Tarot Tree — AI Tarot, Runes, Lenormand & Astral",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tarot Tree — AI Tarot, Runes, Lenormand & Astral",
    description:
      "AI Tarot, Runes, Lenormand, physical spread scanner & Natal Charts. Free to start — no registration required.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: "/favicon.png",
    apple: "/apple-touch-icon.png",
  },
};

export function SiteDocument({ children, lang }: { children: ReactNode; lang: string }) {
  return (
    <html lang={lang} suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

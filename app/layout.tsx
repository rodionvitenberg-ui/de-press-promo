import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

export const viewport: Viewport = {
  themeColor: "#0C101B",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Tarot Tales — AI Tarot, Runes, Lenormand & Astral",
    template: "%s",
  },
  description:
    "Your personal space for Tarot, Runes, Lenormand, physical card scanning, AI Oracle synthesis, and Natal Charts — private, offline-first, no account required to begin.",
  openGraph: {
    type: "website",
    siteName: "Tarot Tales",
    title: "Tarot Tales — AI Tarot, Runes, Lenormand & Astral",
    description:
      "Scan real Tarot spreads with your camera, explore tactile 3D digital readings, chat with the AI Oracle, and map natal charts & synastry.",
    url: SITE_URL,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Tarot Tales — AI Tarot, Runes, Lenormand & Astral",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tarot Tales — AI Tarot, Runes, Lenormand & Astral",
    description:
      "AI Tarot, Runes, Lenormand, physical spread scanner & Natal Charts. Free to start — no registration required.",
    images: ["/og-image.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.png", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.png",
    apple: [{ url: "/apple-touch-icon.png", sizes: "192x192", type: "image/png" }],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}

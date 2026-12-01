import type { Metadata } from "next";
import { SEO_MEANINGS } from "../../lib/seo-meanings";
import AlmanacCatalogClient from "@/components/almanac/AlmanacCatalogClient";
import { appBaseUrl } from "@/components/shop/shop-api";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

export const metadata: Metadata = {
  title: "Tarot, Lenormand & Elder Futhark Rune Meanings — Tarot Tree Almanac",
  description:
    "Explore grounded, non-fatalistic psychological meanings for all 78 Tarot cards, 36 Petit Lenormand cards, and 24 Elder Futhark Runes — free and offline-first in Tarot Tree.",
  alternates: {
    canonical: `${SITE_URL}/meanings/`,
  },
};

export default function MeaningsIndexPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tarot Tree Almanac — 138 Card & Rune Meanings",
    url: `${SITE_URL}/meanings/`,
    description:
      "Psychological, non-fatalistic meanings for 78 Tarot cards, 36 Lenormand cards, and 24 Elder Futhark Runes.",
  };

  return (
    <main className="almanac-main" role="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="almanac-wrap">
        <header className="almanac-hero">
          <div className="almanac-hero-copy">
            <p className="almanac-kicker">TAROT TREE · ALMANAC</p>
            <h1 className="almanac-h1">
              Card &amp; Rune Meanings
            </h1>
            <p className="almanac-lead">
              Grounded, psychological interpretations for all 78 Tarot cards, 36 Petit
              Lenormand cards, and 24 Elder Futhark Runes — designed as mirrors for
              reflection, never fatalistic predictions.
            </p>
          </div>
          <div className="almanac-hero-actions">
            <a
              href={`${appBaseUrl()}/?startapp=table`}
              target="_blank"
              rel="noopener noreferrer"
              className="almanac-cta-primary"
            >
              Draw a Free Spread →
            </a>
            <a href="/account/#pro" className="almanac-cta-ghost">
              Subscriptions &amp; PRO
            </a>
          </div>
        </header>

        <AlmanacCatalogClient entries={SEO_MEANINGS} />
      </div>
    </main>
  );
}

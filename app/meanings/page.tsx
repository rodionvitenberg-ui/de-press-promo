import type { Metadata } from "next";
import Link from "next/link";
import { getSeoMeaningsBySystem, type SeoMeaningEntry } from "../../lib/seo-meanings";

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

function SystemSection({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle: string;
  items: SeoMeaningEntry[];
}) {
  return (
    <section style={{ marginTop: "48px" }}>
      <div style={{ marginBottom: "18px" }}>
        <h2
          style={{
            fontSize: "26px",
            fontWeight: 700,
            color: "#F4F2FA",
            margin: "0 0 6px",
          }}
        >
          {title}
        </h2>
        <p style={{ fontSize: "14px", color: "#B8B4CC", margin: 0 }}>
          {subtitle}
        </p>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))",
          gap: "12px",
        }}
      >
        {items.map((item) => (
          <Link
            key={`${item.system}-${item.slug}`}
            href={`/meanings/${item.system}/${item.slug}/`}
            style={{
              display: "block",
              padding: "14px 16px",
              borderRadius: "16px",
              background: "rgba(18, 20, 32, 0.86)",
              border: "1px solid rgba(167, 139, 250, 0.20)",
              textDecoration: "none",
              color: "#F4F2FA",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                fontSize: "11px",
                letterSpacing: "0.08em",
                color: "#A78BFA",
                marginBottom: "6px",
                textTransform: "uppercase",
              }}
            >
              <span>{item.categoryEn}</span>
              <span>{item.glyph}</span>
            </div>
            <div style={{ fontSize: "16px", fontWeight: 700, marginBottom: "4px" }}>
              {item.nameEn}
            </div>
            <div style={{ fontSize: "12px", color: "#9C97B8" }}>
              {item.nameRu} · {item.keywordsEn.slice(0, 2).join(", ")}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function MeaningsIndexPage() {
  const tarot = getSeoMeaningsBySystem("tarot");
  const lenormand = getSeoMeaningsBySystem("lenormand");
  const runes = getSeoMeaningsBySystem("runes");

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Tarot Tree Almanac — 138 Card & Rune Meanings",
    url: `${SITE_URL}/meanings/`,
    description:
      "Psychological, non-fatalistic meanings for 78 Tarot cards, 36 Lenormand cards, and 24 Elder Futhark Runes.",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #17152B 0%, #06070B 62%)",
        color: "#F4F2FA",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        padding: "32px 20px 80px",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div style={{ maxWidth: "1080px", margin: "0 auto" }}>
        <nav
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "36px",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Link
            href="/"
            style={{
              color: "#A78BFA",
              textDecoration: "none",
              fontWeight: 700,
              letterSpacing: "0.14em",
              fontSize: "12px",
              textTransform: "uppercase",
            }}
          >
            ✦ TAROT TREE
          </Link>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <a
              href="https://app.soshallitbe.cyou/?startapp=table"
              style={{
                padding: "9px 16px",
                borderRadius: "999px",
                background: "#A78BFA",
                color: "#09090D",
                fontWeight: 700,
                fontSize: "13px",
                textDecoration: "none",
              }}
            >
              Draw a Free Spread →
            </a>
            <Link
              href="/pro/"
              style={{
                padding: "9px 16px",
                borderRadius: "999px",
                border: "1px solid rgba(167, 139, 250, 0.35)",
                color: "#F4F2FA",
                fontWeight: 600,
                fontSize: "13px",
                textDecoration: "none",
              }}
            >
              Tarot Tree PRO
            </Link>
          </div>
        </nav>

        <header
          style={{
            padding: "32px 28px",
            borderRadius: "24px",
            background: "rgba(11, 13, 20, 0.86)",
            border: "1px solid rgba(167, 139, 250, 0.24)",
          }}
        >
          <p
            style={{
              fontSize: "11px",
              letterSpacing: "0.18em",
              color: "#FBBF24",
              textTransform: "uppercase",
              margin: "0 0 10px",
              fontWeight: 700,
            }}
          >
            SANCTUARY ALMANAC · 138 ARCHETYPES
          </p>
          <h1
            style={{
              fontSize: "clamp(28px, 4.5vw, 44px)",
              lineHeight: 1.12,
              margin: "0 0 14px",
              fontWeight: 800,
            }}
          >
            Tarot, Lenormand &amp; Elder Futhark Rune Meanings
          </h1>
          <p
            style={{
              fontSize: "16px",
              lineHeight: 1.6,
              color: "#C4C0D8",
              maxWidth: "740px",
              margin: 0,
            }}
          >
            Clear, psychological, non-fatalistic interpretations for all 78 Tarot cards, 36
            Petit Lenormand cards, and 24 Elder Futhark Runes — complete with upright &amp;
            shadow meanings, combinations, and Socratic reflection questions.
          </p>
        </header>

        <SystemSection
          title="Tarot Deck (78 Cards)"
          subtitle="22 Major Arcana & 56 Minor Arcana — upright, reversed, and Socratic reflection."
          items={tarot}
        />
        <SystemSection
          title="Petit Lenormand (36 Cards)"
          subtitle="Traditional upright meanings, classic card combinations, and timing indicators."
          items={lenormand}
        />
        <SystemSection
          title="Elder Futhark Runes (24 Stones)"
          subtitle="Three Aetts — upright meaning, historical lore, and merkstave shadow states."
          items={runes}
        />
      </div>
    </main>
  );
}

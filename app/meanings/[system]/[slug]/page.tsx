import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SEO_MEANINGS,
  getSeoMeaning,
  getSeoMeaningsBySystem,
  type SeoSystem,
} from "../../../../lib/seo-meanings";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

export function generateStaticParams() {
  return SEO_MEANINGS.map((item) => ({
    system: item.system,
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ system: string; slug: string }>;
}): Promise<Metadata> {
  const { system, slug } = await params;
  const entry = getSeoMeaning(system, slug);
  if (!entry) return { title: "Not Found — Tarot Tree" };

  const systemTitle =
    entry.system === "tarot"
      ? "Tarot Card Meaning"
      : entry.system === "lenormand"
      ? "Lenormand Card Meaning"
      : "Elder Futhark Rune Meaning";

  const title = `${entry.nameEn} (${entry.nameRu}) — ${systemTitle} | Tarot Tree`;
  const description = `${entry.nameEn}: ${entry.primaryEn} Keywords: ${entry.keywordsEn.join(", ")}. Explore upright, shadow, and reflective guidance in Tarot Tree.`;
  const canonical = `${SITE_URL}/meanings/${entry.system}/${entry.slug}/`;

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: "Tarot Tree",
    },
  };
}

export default async function MeaningDetailPage({
  params,
}: {
  params: Promise<{ system: string; slug: string }>;
}) {
  const { system, slug } = await params;
  const entry = getSeoMeaning(system, slug);
  if (!entry) notFound();

  const siblings = getSeoMeaningsBySystem(entry.system as SeoSystem);
  const idx = siblings.findIndex((s) => s.slug === entry.slug);
  const prev = idx > 0 ? siblings[idx - 1] : null;
  const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
  const related = siblings
    .filter((s) => s.slug !== entry.slug)
    .slice(Math.max(0, idx - 2), Math.max(4, idx + 3))
    .slice(0, 4);

  const systemLabel =
    entry.system === "tarot"
      ? "Tarot"
      : entry.system === "lenormand"
      ? "Lenormand"
      : "Elder Futhark Rune";

  const shadowHeadingEn =
    entry.system === "runes" ? "Merkstave (Reversed / Shadow)" : "Reversed Meaning";
  const shadowHeadingRu =
    entry.system === "runes" ? "Перевёрнутое положение (Меркстав)" : "Перевёрнутое значение";

  const faqEntries = [
    {
      "@type": "Question",
      name: `What does ${entry.nameEn} mean in ${systemLabel}?`,
      acceptedAnswer: {
        "@type": "Answer",
        text: `${entry.primaryEn} Key themes: ${entry.keywordsEn.join(", ")}.`,
      },
    },
    ...(entry.shadowEn
      ? [
          {
            "@type": "Question",
            name: `What does ${entry.nameEn} reversed mean?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: entry.shadowEn,
            },
          },
        ]
      : []),
    ...(entry.extraEn
      ? [
          {
            "@type": "Question",
            name: `How can I reflect on ${entry.nameEn} in a reading?`,
            acceptedAnswer: {
              "@type": "Answer",
              text: entry.extraEn,
            },
          },
        ]
      : []),
  ];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: `${entry.nameEn} — ${systemLabel} Meaning`,
      description: entry.primaryEn,
      url: `${SITE_URL}/meanings/${entry.system}/${entry.slug}/`,
      author: { "@type": "Organization", name: "Tarot Tree" },
      publisher: { "@type": "Organization", name: "Tarot Tree", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqEntries,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Tarot Tree",
      applicationCategory: "LifestyleApplication",
      operatingSystem: "Web, Android, Telegram Mini App",
      url: "https://app.soshallitbe.cyou/",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ];

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "radial-gradient(circle at top, #17152B 0%, #06070B 62%)",
        color: "#F4F2FA",
        fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        padding: "28px 20px 80px",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <article style={{ maxWidth: "840px", margin: "0 auto" }}>
        <nav
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "28px",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "13px" }}>
            <Link href="/" style={{ color: "#A78BFA", textDecoration: "none", fontWeight: 700 }}>
              ✦ TAROT TREE
            </Link>
            <span style={{ color: "#686482" }}>/</span>
            <Link href="/meanings/" style={{ color: "#C4C0D8", textDecoration: "none" }}>
              Almanac
            </Link>
          </div>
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
            Open Interactive Table →
          </a>
        </nav>

        <header
          style={{
            padding: "28px",
            borderRadius: "24px",
            background: "rgba(11, 13, 20, 0.88)",
            border: "1px solid rgba(167, 139, 250, 0.24)",
            marginBottom: "22px",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              marginBottom: "10px",
            }}
          >
            <span
              style={{
                fontSize: "11px",
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "#FBBF24",
                fontWeight: 700,
              }}
            >
              {entry.categoryEn} · {entry.categoryRu}
            </span>
            <span style={{ fontSize: "22px", color: "#A78BFA", fontWeight: 700 }}>
              {entry.glyph}
            </span>
          </div>
          <h1
            style={{
              fontSize: "clamp(28px, 4.8vw, 42px)",
              lineHeight: 1.12,
              margin: "0 0 8px",
              fontWeight: 800,
            }}
          >
            {entry.nameEn}
          </h1>
          <p style={{ fontSize: "16px", color: "#A9A4C4", margin: "0 0 18px" }}>
            {entry.nameRu} — {systemLabel} Meaning &amp; Psychological Guide
          </p>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {entry.keywordsEn.map((kw) => (
              <span
                key={kw}
                style={{
                  padding: "6px 12px",
                  borderRadius: "999px",
                  background: "rgba(167, 139, 250, 0.14)",
                  border: "1px solid rgba(167, 139, 250, 0.30)",
                  fontSize: "12px",
                  color: "#E7E2FA",
                  fontWeight: 600,
                }}
              >
                {kw}
              </span>
            ))}
          </div>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
            marginBottom: "22px",
          }}
        >
          <div
            style={{
              padding: "22px",
              borderRadius: "20px",
              background: "rgba(18, 20, 32, 0.86)",
              border: "1px solid rgba(167, 139, 250, 0.22)",
            }}
          >
            <h2 style={{ fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#A78BFA", margin: "0 0 10px" }}>
              Upright Meaning · Прямое значение
            </h2>
            <p style={{ fontSize: "15.5px", lineHeight: 1.65, color: "#F4F2FA", margin: "0 0 12px" }}>
              {entry.primaryEn}
            </p>
            {entry.primaryRu && (
              <p style={{ fontSize: "14px", lineHeight: 1.6, color: "#B8B4CC", margin: 0 }}>
                {entry.primaryRu}
              </p>
            )}
          </div>

          {entry.shadowEn ? (
            <div
              style={{
                padding: "22px",
                borderRadius: "20px",
                background: "rgba(18, 20, 32, 0.86)",
                border: "1px solid rgba(251, 191, 36, 0.22)",
              }}
            >
              <h2 style={{ fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#FBBF24", margin: "0 0 10px" }}>
                {shadowHeadingEn} · {shadowHeadingRu}
              </h2>
              <p style={{ fontSize: "15.5px", lineHeight: 1.65, color: "#F4F2FA", margin: "0 0 12px" }}>
                {entry.shadowEn}
              </p>
              {entry.shadowRu && (
                <p style={{ fontSize: "14px", lineHeight: 1.6, color: "#B8B4CC", margin: 0 }}>
                  {entry.shadowRu}
                </p>
              )}
            </div>
          ) : (
            <div
              style={{
                padding: "22px",
                borderRadius: "20px",
                background: "rgba(18, 20, 32, 0.86)",
                border: "1px solid rgba(251, 191, 36, 0.22)",
              }}
            >
              <h2 style={{ fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#FBBF24", margin: "0 0 10px" }}>
                {entry.system === "lenormand" ? "Upright Tradition" : "Symmetrical Rune"}
              </h2>
              <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#C4C0D8", margin: 0 }}>
                {entry.system === "lenormand"
                  ? "By authentic Petit Lenormand tradition, cards are read upright only — nuance comes from neighboring card combinations."
                  : "This Elder Futhark rune is visually symmetrical and does not take a reversed merkstave state."}
              </p>
            </div>
          )}
        </section>

        {entry.extraEn && (
          <section
            style={{
              padding: "22px",
              borderRadius: "20px",
              background: "rgba(11, 13, 20, 0.86)",
              border: "1px solid rgba(167, 139, 250, 0.20)",
              marginBottom: "22px",
            }}
          >
            <h2 style={{ fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#A78BFA", margin: "0 0 10px" }}>
              {entry.extraTitleEn} · {entry.extraTitleRu}
            </h2>
            <p style={{ fontSize: "16px", lineHeight: 1.6, color: "#F4F2FA", margin: "0 0 10px" }}>
              {entry.extraEn}
            </p>
            {entry.extraRu && (
              <p style={{ fontSize: "14px", lineHeight: 1.6, color: "#B8B4CC", margin: 0 }}>
                {entry.extraRu}
              </p>
            )}
          </section>
        )}

        {entry.combinationsEn.length > 0 && (
          <section
            style={{
              padding: "22px",
              borderRadius: "20px",
              background: "rgba(18, 20, 32, 0.86)",
              border: "1px solid rgba(167, 139, 250, 0.20)",
              marginBottom: "22px",
            }}
          >
            <h2 style={{ fontSize: "13px", letterSpacing: "0.12em", textTransform: "uppercase", color: "#A78BFA", margin: "0 0 12px" }}>
              Key Combinations · Классические сочетания
            </h2>
            <ul style={{ margin: 0, paddingLeft: "18px", lineHeight: 1.7, color: "#E7E2FA" }}>
              {entry.combinationsEn.map((combo, i) => (
                <li key={combo} style={{ marginBottom: "8px" }}>
                  <div>{combo}</div>
                  {entry.combinationsRu[i] && (
                    <div style={{ fontSize: "13px", color: "#B8B4CC" }}>
                      {entry.combinationsRu[i]}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* High-converting calm sanctuary CTA */}
        <section
          style={{
            padding: "26px",
            borderRadius: "24px",
            background: "linear-gradient(135deg, rgba(167, 139, 250, 0.16), rgba(245, 158, 11, 0.10))",
            border: "1px solid rgba(167, 139, 250, 0.35)",
            marginBottom: "28px",
          }}
        >
          <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "0 0 8px" }}>
            Draw {entry.nameEn} on the 3D Tactile Table — Free
          </h2>
          <p style={{ fontSize: "14.5px", lineHeight: 1.6, color: "#D6D2E8", margin: "0 0 18px" }}>
            Scan your physical Tarot spread with your phone camera, shuffle a tactile 3D deck
            in your browser, or ask our non-fatalistic AI Oracle. 100% local-first, zero signup
            required to begin.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <a
              href="https://app.soshallitbe.cyou/?startapp=table"
              style={{
                padding: "11px 20px",
                borderRadius: "999px",
                background: "#A78BFA",
                color: "#09090D",
                fontWeight: 800,
                fontSize: "14px",
                textDecoration: "none",
              }}
            >
              ✦ Pull a Free Spread Now
            </a>
            <a
              href="https://app.soshallitbe.cyou/?startapp=synastry"
              style={{
                padding: "11px 20px",
                borderRadius: "999px",
                border: "1px solid rgba(251, 191, 36, 0.45)",
                color: "#FDE68A",
                fontWeight: 700,
                fontSize: "14px",
                textDecoration: "none",
              }}
            >
              ☽ Check Free Synastry
            </a>
          </div>
        </section>

        {/* Internal SEO link graph: prev/next + related */}
        <nav
          style={{
            display: "flex",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "28px",
            flexWrap: "wrap",
          }}
        >
          {prev ? (
            <Link
              href={`/meanings/${prev.system}/${prev.slug}/`}
              style={{ color: "#A78BFA", textDecoration: "none", fontSize: "14px", fontWeight: 600 }}
            >
              ← {prev.nameEn}
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link
              href={`/meanings/${next.system}/${next.slug}/`}
              style={{ color: "#A78BFA", textDecoration: "none", fontSize: "14px", fontWeight: 600 }}
            >
              {next.nameEn} →
            </Link>
          )}
        </nav>

        <section>
          <h3 style={{ fontSize: "13px", letterSpacing: "0.14em", textTransform: "uppercase", color: "#9C97B8", margin: "0 0 12px" }}>
            Explore More {systemLabel} Meanings
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
              gap: "10px",
            }}
          >
            {related.map((item) => (
              <Link
                key={item.slug}
                href={`/meanings/${item.system}/${item.slug}/`}
                style={{
                  padding: "12px 14px",
                  borderRadius: "14px",
                  background: "rgba(18, 20, 32, 0.72)",
                  border: "1px solid rgba(167, 139, 250, 0.16)",
                  textDecoration: "none",
                  color: "#F4F2FA",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                <div>{item.nameEn}</div>
                <div style={{ fontSize: "12px", color: "#9C97B8", fontWeight: 400 }}>
                  {item.nameRu}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </article>
    </main>
  );
}

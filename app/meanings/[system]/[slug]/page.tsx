import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  SEO_MEANINGS,
  getSeoMeaning,
  getSeoMeaningsBySystem,
  type SeoSystem,
} from "../../../../lib/seo-meanings";
import {
  ELEMENT_META,
  getEntryElement,
  systemDisplayName,
} from "@/lib/almanac-meta";
import {
  DEFAULT_RUNE_PACK_ID,
  DEFAULT_TAROT_DECK_ID,
  runeStoneImageUrl,
  tarotCardImageUrl,
} from "@/lib/almanac-decks";
import CardOrientationToggle from "@/components/almanac/CardOrientationToggle";
import { appBaseUrl } from "@/components/shop/shop-api";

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

  const sysName = systemDisplayName(entry.system);
  const element = getEntryElement(entry);
  const elMeta = element ? ELEMENT_META[element] : null;

  const faqEntries = [
    {
      "@type": "Question",
      name: `What does ${entry.nameEn} mean in ${sysName.en}?`,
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
      headline: `${entry.nameEn} — ${sysName.en} Meaning`,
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
      url: `${appBaseUrl()}/`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
  ];

  return (
    <main className="almanac-main almanac-main--detail" role="main">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="almanac-wrap almanac-wrap--detail">
        {/* App-style CardDetailSheet Header */}
        <header className="almanac-detail-header">
          <a href="/meanings/" className="almanac-back-link">
            ← Almanac
          </a>

          <div className="almanac-detail-titles">
            <h1 className="almanac-detail-title">{entry.nameEn}</h1>
            <p className="almanac-detail-subtitle">
              {entry.glyph} · {entry.categoryEn.toUpperCase()} · {entry.nameRu}
            </p>
          </div>

          <div className="almanac-detail-badge-slot">
            {elMeta && element ? (
              <span className={`almanac-pill almanac-pill--lg almanac-pill--${element}`}>
                <img src={elMeta.icon} alt="" width={14} height={14} />
                <span>{elMeta.labelEn.toUpperCase()}</span>
              </span>
            ) : (
              <span className="almanac-pill almanac-pill--lg">
                <span>{sysName.en.toUpperCase()}</span>
              </span>
            )}
          </div>
        </header>

        <CardOrientationToggle
          id={entry.id}
          system={entry.system}
          glyph={entry.glyph}
          nameEn={entry.nameEn}
          nameRu={entry.nameRu}
          categoryEn={entry.categoryEn}
          element={element}
          primaryEn={entry.primaryEn}
          primaryRu={entry.primaryRu}
          shadowEn={entry.shadowEn}
          shadowRu={entry.shadowRu}
          keywordsEn={entry.keywordsEn}
          keywordsRu={entry.keywordsRu}
          extraTitleEn={entry.extraTitleEn}
          extraTitleRu={entry.extraTitleRu}
          extraEn={entry.extraEn}
          extraRu={entry.extraRu}
          combinationsEn={entry.combinationsEn}
          combinationsRu={entry.combinationsRu}
          timingEn={entry.timingEn}
          timingRu={entry.timingRu}
        />

        {/* App Deep-Link CTA Card */}
        <section className="almanac-cta-card">
          <div>
            <p className="almanac-eyebrow">TAROT TREE · FREE 3D TABLE</p>
            <h2 className="almanac-cta-title">
              Explore {entry.nameEn} in a live spread
            </h2>
            <p className="almanac-cta-desc">
              Pull cards on the 3D Sanctuary table, scan your physical deck with
              camera vision, or reflect with the AI Oracle — private and offline-first.
            </p>
          </div>
          <div className="almanac-cta-actions">
            <a
              href={`${appBaseUrl()}/?startapp=table`}
              target="_blank"
              rel="noopener noreferrer"
              className="almanac-cta-primary"
            >
              Open 3D Table →
            </a>
            <a
              href={`${appBaseUrl()}/?startapp=synastry`}
              target="_blank"
              rel="noopener noreferrer"
              className="almanac-cta-ghost"
            >
              Natal &amp; Synastry
            </a>
          </div>
        </section>

        {/* Prev / Next Navigation */}
        <nav className="almanac-pager" aria-label="Adjacent meanings">
          {prev ? (
            <a
              href={`/meanings/${prev.system}/${prev.slug}/`}
              className="almanac-pager-link"
            >
              <span className="almanac-eyebrow">← PREVIOUS</span>
              <strong>
                {prev.glyph} {prev.nameEn}
              </strong>
            </a>
          ) : (
            <span />
          )}
          {next ? (
            <a
              href={`/meanings/${next.system}/${next.slug}/`}
              className="almanac-pager-link almanac-pager-link--next"
            >
              <span className="almanac-eyebrow">NEXT →</span>
              <strong>
                {next.glyph} {next.nameEn}
              </strong>
            </a>
          ) : (
            <span />
          )}
        </nav>

        {/* Related Cards Grid */}
        {related.length > 0 ? (
          <section className="almanac-related">
            <p className="almanac-eyebrow">MORE IN {sysName.en.toUpperCase()}</p>
            <div className="almanac-related-grid">
              {related.map((item) => (
                <a
                  key={item.slug}
                  href={`/meanings/${item.system}/${item.slug}/`}
                  className={`almanac-card ${
                    item.system === "tarot"
                      ? "almanac-card--art"
                      : item.system === "runes"
                        ? "almanac-card--rune"
                        : ""
                  }`}
                >
                  {item.system === "tarot" ? (
                    <>
                      <div className="almanac-card-frame almanac-card-frame--native">
                        <img
                          src={tarotCardImageUrl(DEFAULT_TAROT_DECK_ID, item.id)}
                          alt={item.nameEn}
                          loading="lazy"
                          decoding="async"
                          className="almanac-card-img"
                        />
                      </div>
                      <div className="almanac-card-caption">
                        <h3 className="almanac-card-title">{item.nameEn}</h3>
                        <p className="almanac-card-ru">{item.nameRu}</p>
                      </div>
                    </>
                  ) : item.system === "runes" ? (
                    <>
                      <div className="almanac-rune-stage">
                        <img
                          src={runeStoneImageUrl(DEFAULT_RUNE_PACK_ID, item.id)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="almanac-rune-stone"
                        />
                        <span className="almanac-rune-glyph" style={{ color: "#E9D5FF" }}>
                          {item.glyph}
                        </span>
                      </div>
                      <div className="almanac-card-caption">
                        <h3 className="almanac-card-title">{item.nameEn}</h3>
                        <p className="almanac-card-ru">{item.nameRu}</p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="almanac-card-top">
                        <span className="almanac-card-glyph">{item.glyph}</span>
                        <span className="almanac-card-cat">{item.categoryEn}</span>
                      </div>
                      <h3 className="almanac-card-title">{item.nameEn}</h3>
                      <p className="almanac-card-ru">{item.nameRu}</p>
                    </>
                  )}
                </a>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

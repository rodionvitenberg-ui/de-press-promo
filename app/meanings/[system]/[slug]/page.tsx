import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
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
  LENORMAND_INSETS,
  runeStoneImageUrl,
  tarotCardImageUrl,
} from "@/lib/almanac-decks";
import CardOrientationToggle from "@/components/almanac/CardOrientationToggle";
import { appBaseUrl } from "@/components/shop/shop-api";
import { getTranslator } from "@/i18n";
import { getRequestLocale } from "@/lib/server-locale";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");

export async function generateMetadata({
  params,
}: {
  params: Promise<{ system: string; slug: string }>;
}): Promise<Metadata> {
  const { system, slug } = await params;
  const entry = getSeoMeaning(system, slug);
  if (!entry) return { title: "Not Found — Tarot Tales" };

  const locale = await getRequestLocale();
  const isRu = locale === "ru";
  const name = isRu ? entry.nameRu : entry.nameEn;

  const systemTitle =
    entry.system === "tarot"
      ? isRu
        ? "Значение карты Таро"
        : "Tarot Card Meaning"
      : entry.system === "lenormand"
        ? isRu
          ? "Значение карты Ленорман"
          : "Lenormand Card Meaning"
        : isRu
          ? "Значение руны Старшего Футарка"
          : "Elder Futhark Rune Meaning";

  const title = `${name} — ${systemTitle} | Tarot Tales`;
  const primary = isRu ? entry.primaryRu : entry.primaryEn;
  const keywords = isRu ? entry.keywordsRu : entry.keywordsEn;
  const description = `${name}: ${primary} ${keywords.join(", ")}.`;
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
      siteName: "Tarot Tales",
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

  const locale = await getRequestLocale();
  const t = getTranslator(locale);
  const isRu = locale === "ru";

  const siblings = getSeoMeaningsBySystem(entry.system as SeoSystem);
  const idx = siblings.findIndex((s) => s.slug === entry.slug);
  const prev = idx > 0 ? siblings[idx - 1] : null;
  const next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null;
  const related = siblings
    .filter((s) => s.slug !== entry.slug)
    .slice(Math.max(0, idx - 2), Math.max(4, idx + 3))
    .slice(0, 4);

  const sysName = systemDisplayName(entry.system);
  const sysLabel =
    entry.system === "tarot"
      ? t("almanac.system.tarot")
      : entry.system === "lenormand"
        ? t("almanac.system.lenormand")
        : t("almanac.system.runes");
  const element = getEntryElement(entry);
  const elMeta = element ? ELEMENT_META[element] : null;
  const elLabel = element ? t(`almanac.element.${element}`) : null;

  const displayName = isRu ? entry.nameRu : entry.nameEn;
  const displayCategory = isRu ? entry.categoryRu : entry.categoryEn;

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
      author: { "@type": "Organization", name: "Tarot Tales" },
      publisher: { "@type": "Organization", name: "Tarot Tales", url: SITE_URL },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqEntries,
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Tarot Tales",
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
            {t("almanac.detail.back")}
          </a>

          <div className="almanac-detail-titles">
            <h1 className="almanac-detail-title">{displayName}</h1>
            <p className="almanac-detail-subtitle">
              {entry.glyph} · {displayCategory.toUpperCase()}
            </p>
          </div>

          <div className="almanac-detail-badge-slot">
            {elMeta && element && elLabel ? (
              <span className={`almanac-pill almanac-pill--lg almanac-pill--${element}`}>
                <img src={elMeta.icon} alt="" width={14} height={14} />
                <span>{elLabel.toUpperCase()}</span>
              </span>
            ) : (
              <span className="almanac-pill almanac-pill--lg">
                <span>{sysLabel.toUpperCase()}</span>
              </span>
            )}
          </div>
        </header>

        <CardOrientationToggle
          locale={locale}
          labels={{
            upright: t("almanac.detail.upright"),
            reversed: t("almanac.detail.reversed"),
            merkstave: t("almanac.detail.merkstave"),
            showFace: t("almanac.detail.showFace"),
            cardBack: t("almanac.detail.cardBack"),
            coreMeaning: t("almanac.detail.coreMeaning"),
            uprightMeaning: t("almanac.detail.uprightMeaning"),
            keywords: t("almanac.detail.keywords"),
            combinations: t("almanac.detail.combinations"),
            timing: t("almanac.detail.timing"),
            reflection: t("almanac.detail.reflection"),
          }}
          id={entry.id}
          system={entry.system}
          glyph={entry.glyph}
          nameEn={entry.nameEn}
          nameRu={entry.nameRu}
          categoryEn={entry.categoryEn}
          categoryRu={entry.categoryRu}
          element={element}
          elementLabel={elLabel}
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
            <p className="almanac-eyebrow">{t("almanac.detail.ctaEyebrow")}</p>
            <h2 className="almanac-cta-title">
              {displayName} · {t("almanac.detail.ctaTitle")}
            </h2>
            <p className="almanac-cta-desc">{t("almanac.detail.ctaDesc")}</p>
          </div>
          <div className="almanac-cta-actions">
            <a
              href={`${appBaseUrl()}/?startapp=table`}
              target="_blank"
              rel="noopener noreferrer"
              className="almanac-cta-primary"
            >
              {t("almanac.detail.ctaTable")}
            </a>
            <a
              href={`${appBaseUrl()}/?startapp=synastry`}
              target="_blank"
              rel="noopener noreferrer"
              className="almanac-cta-ghost"
            >
              {t("almanac.detail.ctaAstral")}
            </a>
          </div>
        </section>

        {/* Prev / Next Navigation */}
        <nav className="almanac-pager" aria-label={t("almanac.title")}>
          {prev ? (
            <a
              href={`/meanings/${prev.system}/${prev.slug}/`}
              className="almanac-pager-link"
            >
              <span className="almanac-eyebrow">{t("almanac.detail.prev")}</span>
              <strong>
                {prev.glyph} {isRu ? prev.nameRu : prev.nameEn}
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
              <span className="almanac-eyebrow">{t("almanac.detail.next")}</span>
              <strong>
                {next.glyph} {isRu ? next.nameRu : next.nameEn}
              </strong>
            </a>
          ) : (
            <span />
          )}
        </nav>

        {/* Related Cards Grid */}
        {related.length > 0 ? (
          <section className="almanac-related">
            <p className="almanac-eyebrow">
              {t("almanac.detail.moreIn")} {sysLabel.toUpperCase()}
            </p>
            <div className="almanac-related-grid">
              {related.map((item) => {
                const relName = isRu ? item.nameRu : item.nameEn;
                const inset = LENORMAND_INSETS[item.id] ?? {
                  label: item.glyph,
                  isRed: false,
                };
                return (
                  <a
                    key={item.slug}
                    href={`/meanings/${item.system}/${item.slug}/`}
                    className={`almanac-card ${
                      item.system === "tarot"
                        ? "almanac-card--art"
                        : item.system === "runes"
                          ? "almanac-card--rune"
                          : "almanac-card--porcelain"
                    }`}
                  >
                    {item.system === "tarot" ? (
                      <>
                        <div className="almanac-card-frame almanac-card-frame--native">
                          <img
                            src={tarotCardImageUrl(DEFAULT_TAROT_DECK_ID, item.id)}
                            alt={relName}
                            loading="lazy"
                            decoding="async"
                            className="almanac-card-img"
                          />
                        </div>
                        <div className="almanac-card-caption">
                          <h3 className="almanac-card-title">{relName}</h3>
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
                          <h3 className="almanac-card-title">{relName}</h3>
                        </div>
                      </>
                    ) : (
                      <div className="almanac-porcelain-plate">
                        <div className="almanac-porcelain-top">
                          <span className="almanac-porcelain-num">
                            {String(item.id).padStart(2, "0")}
                          </span>
                          <span
                            className={`almanac-porcelain-inset ${inset.isRed ? "is-red" : ""}`}
                          >
                            {inset.label}
                          </span>
                        </div>
                        <div className="almanac-porcelain-inner">
                          <span
                            className={`almanac-porcelain-ring ${inset.isRed ? "is-red" : ""}`}
                          >
                            {inset.label}
                          </span>
                        </div>
                        <span className="almanac-porcelain-title">{relName}</span>
                      </div>
                    )}
                  </a>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>
    </main>
  );
}

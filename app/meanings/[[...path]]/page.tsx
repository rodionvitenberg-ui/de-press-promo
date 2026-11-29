import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  SEO_MEANINGS,
  getSeoMeaning,
  getSeoMeaningsBySystem,
  type SeoSystem,
} from "@/lib/seo-meanings";
import { appBaseUrl } from "@/components/shop/shop-api";
import "./reader.css";

const systems = {
  tarot: ["Tarot", "Таро"],
  runes: ["Elder Futhark", "Руны Старшего футарка"],
  lenormand: ["Lenormand", "Ленорман"],
} as const;
const introductions = {
  tarot: [
    "Start with the 22 Major Arcana, or choose a suit to explore the Minor Arcana.",
    "Начните с 22 старших арканов или выберите масть, чтобы перейти к младшим.",
  ],
  runes: [
    "The 24 runes are grouped into three families of eight. Choose a rune to read its meaning and lore.",
    "В Старшем футарке 24 руны. Они разделены на три группы по восемь — атта. Выберите руну, чтобы прочитать о её значении и традиции.",
  ],
  lenormand: [
    "The 36 Lenormand cards follow a numbered sequence. Each entry includes combinations with neighbouring cards.",
    "В малой колоде Ленорман 36 карт. Они идут по номерам. В каждом материале есть значение карты и примеры сочетаний с соседними картами.",
  ],
};
const systemKeys = Object.keys(systems) as SeoSystem[];
const origin = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://soshallitbe.cyou"
).replace(/\/+$/, "");
type Props = { params: Promise<{ path?: string[] }> };

function resolve(path: string[] = []) {
  const ru = path[0] === "ru";
  const parts = ru ? path.slice(1) : path;
  const system = parts[0] as SeoSystem | undefined;
  if (parts.length > 2 || (system && !systemKeys.includes(system))) notFound();
  const entry =
    system && parts[1] ? getSeoMeaning(system, parts[1]) : undefined;
  if (parts.length === 2 && !entry) notFound();
  const base = "/meanings/" + (ru ? "ru/" : "");
  const suffix = parts.length ? parts.join("/") + "/" : "";
  const systemName = system ? systems[system][ru ? 1 : 0] : "";
  const almanac = ru ? "Альманах" : "Almanac";
  const title = entry
    ? ru
      ? entry.nameRu
      : entry.nameEn
    : systemName || almanac;
  return { ru, system, entry, base, suffix, systemName, almanac, title };
}

export function generateStaticParams() {
  const paths = [
    [],
    ...systemKeys.map((s) => [s]),
    ...SEO_MEANINGS.map((e) => [e.system, e.slug]),
  ];
  return paths.flatMap((path) => [{ path }, { path: ["ru", ...path] }]);
}
export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { ru, entry, base, suffix, title, systemName } = resolve(
    (await params).path,
  );
  const fullTitle = [title, entry && systemName, "Tarot Tree"]
    .filter(Boolean)
    .join(" · ");
  const description = entry
    ? ru
      ? entry.primaryRu
      : entry.primaryEn
    : ru
      ? "Значения карт Таро, Ленорман и рун Старшего футарка."
      : "Explore Tarot, Lenormand and Elder Futhark rune meanings.";
  const canonical = origin + base + suffix;
  return {
    title: fullTitle,
    description,
    alternates: {
      canonical,
      languages: {
        en: origin + "/meanings/" + suffix,
        ru: origin + "/meanings/ru/" + suffix,
      },
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonical,
      type: entry ? "article" : "website",
    },
  };
}

export default async function Reader({ params }: Props) {
  const { ru, system, entry, base, suffix, title, systemName, almanac } =
    resolve((await params).path);
  const items = system ? getSeoMeaningsBySystem(system) : [];
  const categories = [
    ...new Set(items.map((e) => (ru ? e.categoryRu : e.categoryEn))),
  ];
  const other = (ru ? "/meanings/" : "/meanings/ru/") + suffix;
  const lang = ru ? "ru" : "en";
  const crumbs = [
    { name: almanac, url: base },
    ...(system ? [{ name: systemName, url: base + system + "/" }] : []),
    ...(entry ? [{ name: title, url: base + suffix }] : []),
  ];
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": entry ? "Article" : "CollectionPage",
        headline: title,
        url: origin + base + suffix,
        inLanguage: lang,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: c.name,
          item: origin + c.url,
        })),
      },
    ],
  };
  return (
    <div className="reader" lang={lang}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <main>
        <nav className="trail">
          {crumbs.slice(0, -1).map((c) => (
            <Link key={c.url} href={c.url}>
              {c.name} ›{" "}
            </Link>
          ))}
        </nav>
        <h1>{title}</h1>
        {system && !entry && (
          <p className="intro">{introductions[system][ru ? 1 : 0]}</p>
        )}
        {entry ? (
          <article>
            <p className="intro">{ru ? entry.primaryRu : entry.primaryEn}</p>
            <p>{(ru ? entry.keywordsRu : entry.keywordsEn).join(" · ")}</p>
            {entry.shadowEn && (
              <>
                <h2>{ru ? "Теневая сторона" : "Shadow meaning"}</h2>
                <p>{ru ? entry.shadowRu : entry.shadowEn}</p>
              </>
            )}
            {entry.extraEn && (
              <>
                <h2>{ru ? entry.extraTitleRu : entry.extraTitleEn}</h2>
                <p>{ru ? entry.extraRu : entry.extraEn}</p>
              </>
            )}
            {entry.combinationsEn.length > 0 && (
              <>
                <h2>{ru ? "Сочетания" : "Combinations"}</h2>
                <ul>
                  {(ru ? entry.combinationsRu : entry.combinationsEn).map(
                    (c) => (
                      <li key={c}>{c}</li>
                    ),
                  )}
                </ul>
              </>
            )}
            {entry.timingEn && (
              <>
                <h2>{ru ? "Время" : "Timing"}</h2>
                <p>{ru ? entry.timingRu : entry.timingEn}</p>
              </>
            )}
            <p>
              <a href={appBaseUrl() + "?startapp=table"}>
                {ru ? "Открыть стол для расклада" : "Open the reading table"} →
              </a>
            </p>
            <nav>
              {items
                .slice(
                  Math.max(0, items.indexOf(entry) - 1),
                  items.indexOf(entry) + 2,
                )
                .filter((e) => e !== entry)
                .map((e) => (
                  <Link key={e.slug} href={base + system + "/" + e.slug + "/"}>
                    {ru ? e.nameRu : e.nameEn}
                  </Link>
                ))}
            </nav>
          </article>
        ) : system ? (
          categories.map((c) => (
            <section key={c}>
              <h2>{c}</h2>
              <ul>
                {items
                  .filter((e) => (ru ? e.categoryRu : e.categoryEn) === c)
                  .map((e) => (
                    <li key={e.slug}>
                      <Link href={base + system + "/" + e.slug + "/"}>
                        {ru ? e.nameRu : e.nameEn}
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          ))
        ) : (
          <>
            <p className="intro">
              {ru
                ? "Значения карт и рун, их сочетания и вопросы для самостоятельного расклада."
                : "Card and rune meanings, combinations and questions for your own readings."}
            </p>
            {systemKeys.map((s) => (
              <h2 key={s}>
                <Link href={base + s + "/"}>
                  {systems[s][ru ? 1 : 0]}{" "}
                  <small>{getSeoMeaningsBySystem(s).length}</small>
                </Link>
              </h2>
            ))}
          </>
        )}
      </main>
      <footer>
        <Link href={other} hrefLang={ru ? "en" : "ru"}>
          {ru ? "English" : "Русский"}
        </Link>
        <Link href="/about/#contact">{ru ? "Написать нам" : "Contact"}</Link>
        <Link href="/account/">{ru ? "Моя библиотека" : "My library"}</Link>
      </footer>
    </div>
  );
}

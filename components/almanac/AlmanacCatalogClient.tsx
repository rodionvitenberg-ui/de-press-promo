"use client";

import { useMemo, useState } from "react";
import type { SeoMeaningEntry, SeoSystem } from "@/lib/seo-meanings";
import {
  ELEMENT_META,
  getEntryElement,
  getEntryGroup,
  type AlmanacElement,
} from "@/lib/almanac-meta";

type SystemFilter = "all" | SeoSystem;

const SYSTEMS: { id: SystemFilter; label: string; count: (n: Record<SeoSystem, number>) => number }[] = [
  { id: "all", label: "ALL", count: (n) => n.tarot + n.lenormand + n.runes },
  { id: "tarot", label: "TAROT", count: (n) => n.tarot },
  { id: "lenormand", label: "LENORMAND", count: (n) => n.lenormand },
  { id: "runes", label: "RUNES", count: (n) => n.runes },
];

const ELEMENTS: AlmanacElement[] = ["fire", "water", "air", "earth"];

export default function AlmanacCatalogClient({
  entries,
}: {
  entries: readonly SeoMeaningEntry[];
}) {
  const [system, setSystem] = useState<SystemFilter>("all");
  const [element, setElement] = useState<AlmanacElement | null>(null);
  const [group, setGroup] = useState<string>("all");
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const out: Record<SeoSystem, number> = { tarot: 0, lenormand: 0, runes: 0 };
    for (const e of entries) out[e.system] += 1;
    return out;
  }, [entries]);

  const availableGroups = useMemo(() => {
    if (system === "all") return [];
    const map = new Map<string, number>();
    for (const e of entries) {
      if (e.system !== system) continue;
      const g = getEntryGroup(e);
      map.set(g, (map.get(g) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [entries, system]);

  const showElements = system !== "lenormand";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (system !== "all" && entry.system !== system) return false;
      if (group !== "all" && getEntryGroup(entry) !== group) return false;
      if (element && showElements) {
        if (getEntryElement(entry) !== element) return false;
      }
      if (q) {
        const hay = [
          entry.nameEn,
          entry.nameRu,
          entry.categoryEn,
          entry.categoryRu,
          entry.glyph,
          ...entry.keywordsEn,
          ...entry.keywordsRu,
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [entries, system, group, element, showElements, query]);

  const groupedForRender = useMemo(() => {
    if (system !== "all") {
      return [{ sys: system, items: filtered }];
    }
    const order: SeoSystem[] = ["tarot", "lenormand", "runes"];
    return order
      .map((sys) => ({
        sys,
        items: filtered.filter((e) => e.system === sys),
      }))
      .filter((s) => s.items.length > 0);
  }, [filtered, system]);

  const sectionMeta: Record<SeoSystem, { title: string; subtitle: string }> = {
    tarot: {
      title: "Tarot · 78 Cards",
      subtitle: "22 Major Arcana & 56 Minor Arcana — Wands, Cups, Swords, Pentacles.",
    },
    lenormand: {
      title: "Petit Lenormand · 36 Cards",
      subtitle: "Concrete everyday archetypes, timing cues, and practical pair combinations.",
    },
    runes: {
      title: "Elder Futhark · 24 Runes",
      subtitle: "Freyr’s, Hagal’s, and Tyr’s Aetts — upright, merkstave, and mythological lore.",
    },
  };

  return (
    <div className="almanac-catalog">
      {/* Pinned App-Style Controls Bar */}
      <div className="almanac-controls">
        <div
          className="almanac-segmented"
          role="tablist"
          aria-label="Divination systems"
        >
          {SYSTEMS.map((tab) => {
            const active = system === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`almanac-seg-btn ${active ? "is-active" : ""}`}
                onClick={() => {
                  setSystem(tab.id);
                  setGroup("all");
                  if (tab.id === "lenormand") setElement(null);
                }}
              >
                <span>{tab.label}</span>
                <span className="almanac-seg-count">{tab.count(counts)}</span>
              </button>
            );
          })}
        </div>

        <div className="almanac-toolbar-row">
          {showElements ? (
            <div
              className="almanac-elements"
              role="group"
              aria-label="Filter by element"
            >
              {ELEMENTS.map((el) => {
                const meta = ELEMENT_META[el];
                const active = element === el;
                return (
                  <button
                    key={el}
                    type="button"
                    aria-pressed={active}
                    className={`almanac-element-btn almanac-element-btn--${el} ${active ? "is-active" : ""}`}
                    onClick={() => setElement((prev) => (prev === el ? null : el))}
                  >
                    <img
                      src={meta.icon}
                      alt=""
                      width={14}
                      height={14}
                      className="almanac-element-icon"
                    />
                    <span>{meta.labelEn}</span>
                  </button>
                );
              })}
            </div>
          ) : null}

          <label className="almanac-search-wrap">
            <span className="u-visually-hidden">Search cards and runes</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search card, rune, keyword… / Поиск…"
              className="almanac-search"
            />
          </label>
        </div>

        {availableGroups.length > 0 ? (
          <div className="almanac-chips" role="group" aria-label="Suits and Aetts">
            <button
              type="button"
              className={`almanac-chip ${group === "all" ? "is-active" : ""}`}
              onClick={() => setGroup("all")}
            >
              All ({counts[system as SeoSystem]})
            </button>
            {availableGroups.map(([gName, gCount]) => (
              <button
                key={gName}
                type="button"
                className={`almanac-chip ${group === gName ? "is-active" : ""}`}
                onClick={() => setGroup((prev) => (prev === gName ? "all" : gName))}
              >
                {gName} ({gCount})
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {groupedForRender.length === 0 ? (
        <div className="almanac-empty">
          <p>No matching entries found.</p>
          <button
            type="button"
            className="almanac-chip is-active"
            onClick={() => {
              setSystem("all");
              setElement(null);
              setGroup("all");
              setQuery("");
            }}
          >
            Reset filters
          </button>
        </div>
      ) : (
        groupedForRender.map(({ sys, items }) => (
          <section key={sys} className="almanac-section">
            <header className="almanac-section-head">
              <h2 className="almanac-section-title">{sectionMeta[sys].title}</h2>
              <p className="almanac-section-sub">{sectionMeta[sys].subtitle}</p>
            </header>

            <div className="almanac-grid">
              {items.map((item) => {
                const el = getEntryElement(item);
                const elMeta = el ? ELEMENT_META[el] : null;
                return (
                  <a
                    key={`${item.system}-${item.slug}`}
                    href={`/meanings/${item.system}/${item.slug}/`}
                    className={`almanac-card ${el ? `almanac-card--${el}` : ""}`}
                  >
                    <div className="almanac-card-top">
                      <span className="almanac-card-glyph">{item.glyph}</span>
                      {elMeta ? (
                        <span
                          className={`almanac-pill almanac-pill--${el}`}
                          title={elMeta.labelEn}
                        >
                          <img
                            src={elMeta.icon}
                            alt=""
                            width={12}
                            height={12}
                          />
                          <span>{elMeta.labelEn}</span>
                        </span>
                      ) : (
                        <span className="almanac-card-cat">
                          {getEntryGroup(item)}
                        </span>
                      )}
                    </div>

                    <h3 className="almanac-card-title">{item.nameEn}</h3>
                    <p className="almanac-card-ru">{item.nameRu}</p>
                    <p className="almanac-card-kw">
                      {item.keywordsEn.slice(0, 3).join(" · ")}
                    </p>
                  </a>
                );
              })}
            </div>
          </section>
        ))
      )}
    </div>
  );
}

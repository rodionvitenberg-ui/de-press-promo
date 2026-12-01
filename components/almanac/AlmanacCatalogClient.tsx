"use client";

import { useEffect, useMemo, useState } from "react";
import type { SeoMeaningEntry, SeoSystem } from "@/lib/seo-meanings";
import {
  ELEMENT_META,
  getEntryElement,
  getEntryGroup,
  type AlmanacElement,
} from "@/lib/almanac-meta";
import {
  ALMANAC_LENORMAND_PACKS,
  ALMANAC_RUNE_PACKS,
  ALMANAC_TAROT_DECKS,
  DEFAULT_LENORMAND_PACK_ID,
  DEFAULT_RUNE_PACK_ID,
  DEFAULT_TAROT_DECK_ID,
  readStoredDeck,
  runeStoneImageUrl,
  tarotCardImageUrl,
  writeStoredDeck,
} from "@/lib/almanac-decks";

type SystemFilter = "all" | SeoSystem;

const SYSTEMS: {
  id: SystemFilter;
  label: string;
  count: (n: Record<SeoSystem, number>) => number;
}[] = [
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

  const [tarotDeck, setTarotDeck] = useState<string>(DEFAULT_TAROT_DECK_ID);
  const [runePack, setRunePack] = useState<string>(DEFAULT_RUNE_PACK_ID);
  const [lenormandPack, setLenormandPack] = useState<string>(
    DEFAULT_LENORMAND_PACK_ID,
  );

  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => {
      if (!active) return;
      setTarotDeck(readStoredDeck("tarot"));
      setRunePack(readStoredDeck("runes"));
      setLenormandPack(readStoredDeck("lenormand"));
    });
    return () => {
      active = false;
    };
  }, []);

  const selectTarotDeck = (id: string) => {
    setTarotDeck(id);
    writeStoredDeck("tarot", id);
  };

  const selectRunePack = (id: string) => {
    setRunePack(id);
    writeStoredDeck("runes", id);
  };

  const selectLenormandPack = (id: string) => {
    setLenormandPack(id);
    writeStoredDeck("lenormand", id);
  };

  const activeRuneStyle =
    ALMANAC_RUNE_PACKS.find((p) => p.id === runePack) ?? ALMANAC_RUNE_PACKS[0];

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
      subtitle:
        "22 Major Arcana & 56 Minor Arcana — Wands, Cups, Swords, Pentacles.",
    },
    lenormand: {
      title: "Petit Lenormand · 36 Cards",
      subtitle:
        "Concrete everyday archetypes, timing cues, and practical pair combinations.",
    },
    runes: {
      title: "Elder Futhark · 24 Runes",
      subtitle:
        "Freyr’s, Hagal’s, and Tyr’s Aetts — upright, merkstave, and mythological lore.",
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

        {/* Deck Selector Bar (Tarot Tree #1 default + all app decks) */}
        {system === "all" || system === "tarot" ? (
          <div className="almanac-deck-bar" role="group" aria-label="Tarot deck">
            <span className="almanac-deck-label">TAROT DECK</span>
            <div className="almanac-deck-pills">
              {ALMANAC_TAROT_DECKS.map((deck) => (
                <button
                  key={deck.id}
                  type="button"
                  aria-pressed={tarotDeck === deck.id}
                  className={`almanac-deck-pill ${tarotDeck === deck.id ? "is-active" : ""}`}
                  onClick={() => selectTarotDeck(deck.id)}
                >
                  <span>{deck.name}</span>
                  {deck.badge ? (
                    <span className="almanac-deck-tag">{deck.badge}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {system === "runes" ? (
          <div className="almanac-deck-bar" role="group" aria-label="Rune set">
            <span className="almanac-deck-label">RUNE SET</span>
            <div className="almanac-deck-pills">
              {ALMANAC_RUNE_PACKS.map((pack) => (
                <button
                  key={pack.id}
                  type="button"
                  aria-pressed={runePack === pack.id}
                  className={`almanac-deck-pill ${runePack === pack.id ? "is-active" : ""}`}
                  onClick={() => selectRunePack(pack.id)}
                >
                  <span>{pack.name}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {system === "lenormand" ? (
          <div
            className="almanac-deck-bar"
            role="group"
            aria-label="Lenormand deck style"
          >
            <span className="almanac-deck-label">STYLE</span>
            <div className="almanac-deck-pills">
              {ALMANAC_LENORMAND_PACKS.map((pack) => (
                <button
                  key={pack.id}
                  type="button"
                  aria-pressed={lenormandPack === pack.id}
                  className={`almanac-deck-pill ${lenormandPack === pack.id ? "is-active" : ""}`}
                  onClick={() => selectLenormandPack(pack.id)}
                >
                  <span>{pack.name}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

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
                    onClick={() =>
                      setElement((prev) => (prev === el ? null : el))
                    }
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
                onClick={() =>
                  setGroup((prev) => (prev === gName ? "all" : gName))
                }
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
              <div>
                <h2 className="almanac-section-title">{sectionMeta[sys].title}</h2>
                <p className="almanac-section-sub">{sectionMeta[sys].subtitle}</p>
              </div>
              {system === "all" && sys === "runes" ? (
                <div className="almanac-inline-packs">
                  {ALMANAC_RUNE_PACKS.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      className={`almanac-chip ${runePack === pack.id ? "is-active" : ""}`}
                      onClick={() => selectRunePack(pack.id)}
                    >
                      {pack.name}
                    </button>
                  ))}
                </div>
              ) : null}
              {system === "all" && sys === "lenormand" ? (
                <div className="almanac-inline-packs">
                  {ALMANAC_LENORMAND_PACKS.map((pack) => (
                    <button
                      key={pack.id}
                      type="button"
                      className={`almanac-chip ${lenormandPack === pack.id ? "is-active" : ""}`}
                      onClick={() => selectLenormandPack(pack.id)}
                    >
                      {pack.name}
                    </button>
                  ))}
                </div>
              ) : null}
            </header>

            <div
              className={`almanac-grid ${sys === "tarot" ? "almanac-grid--tarot" : ""}`}
            >
              {items.map((item) => {
                const el = getEntryElement(item);
                const elMeta = el ? ELEMENT_META[el] : null;

                if (item.system === "tarot") {
                  return (
                    <a
                      key={`tarot-${item.slug}`}
                      href={`/meanings/tarot/${item.slug}/`}
                      className="almanac-card almanac-card--art"
                    >
                      <div
                        className={`almanac-card-frame ${
                          tarotDeck === "tarottree"
                            ? "almanac-card-frame--native"
                            : ""
                        }`}
                      >
                        <img
                          src={tarotCardImageUrl(tarotDeck, item.id)}
                          alt={item.nameEn}
                          loading="lazy"
                          decoding="async"
                          className="almanac-card-img"
                        />
                        {elMeta && el ? (
                          <span
                            className={`almanac-pill almanac-pill--float almanac-pill--${el}`}
                            title={elMeta.labelEn}
                          >
                            <img src={elMeta.icon} alt="" width={11} height={11} />
                          </span>
                        ) : null}
                      </div>
                      <div className="almanac-card-caption">
                        <h3 className="almanac-card-title">{item.nameEn}</h3>
                        <p className="almanac-card-ru">{item.nameRu}</p>
                      </div>
                    </a>
                  );
                }

                if (item.system === "runes") {
                  return (
                    <a
                      key={`runes-${item.slug}`}
                      href={`/meanings/runes/${item.slug}/`}
                      className="almanac-card almanac-card--rune"
                    >
                      <div className="almanac-rune-stage">
                        <img
                          src={runeStoneImageUrl(runePack, item.id)}
                          alt=""
                          loading="lazy"
                          decoding="async"
                          className="almanac-rune-stone"
                        />
                        <span
                          className="almanac-rune-glyph"
                          style={{
                            color: activeRuneStyle.glyphColor,
                            textShadow: `0 0 14px ${activeRuneStyle.glowColor}, 0 2px 3px rgba(0,0,0,0.85)`,
                          }}
                        >
                          {item.glyph}
                        </span>
                      </div>
                      <div className="almanac-card-caption">
                        <h3 className="almanac-card-title">{item.nameEn}</h3>
                        <p className="almanac-card-ru">{item.nameRu}</p>
                      </div>
                    </a>
                  );
                }

                // Lenormand engraved procedural card
                return (
                  <a
                    key={`lenormand-${item.slug}`}
                    href={`/meanings/lenormand/${item.slug}/`}
                    className={`almanac-card almanac-card--lenormand almanac-lenormand--${lenormandPack}`}
                  >
                    <div className="almanac-lenormand-plate">
                      <span className="almanac-lenormand-num">{item.glyph}</span>
                      <span className="almanac-lenormand-name">{item.nameEn}</span>
                      <span className="almanac-lenormand-sub">{item.nameRu}</span>
                      <span className="almanac-lenormand-kw">
                        {item.keywordsEn.slice(0, 2).join(" · ")}
                      </span>
                    </div>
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

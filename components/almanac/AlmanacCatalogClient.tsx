"use client";

import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/i18n/core";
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
  LENORMAND_INSETS,
  readStoredDeck,
  runeStoneImageUrl,
  tarotCardImageUrl,
  writeStoredDeck,
} from "@/lib/almanac-decks";
import ShopClient, { type ShopLabels } from "@/components/shop/ShopClient";

type TopMode = "collections" | "shop";
type SystemFilter = "all" | SeoSystem;

export type AlmanacCatalogLabels = {
  tabCollections: string;
  tabShop: string;
  systemAll: string;
  systemTarot: string;
  systemLenormand: string;
  systemRunes: string;
  deckTarot: string;
  deckRunes: string;
  deckLenormand: string;
  elementFire: string;
  elementWater: string;
  elementAir: string;
  elementEarth: string;
  searchPlaceholder: string;
  allGroup: string;
  empty: string;
  resetFilters: string;
  tarotTitle: string;
  tarotSub: string;
  lenormandTitle: string;
  lenormandSub: string;
  runesTitle: string;
  runesSub: string;
};

const ELEMENTS: AlmanacElement[] = ["fire", "water", "air", "earth"];

export default function AlmanacCatalogClient({
  entries,
  locale,
  labels,
  shopLabels,
}: {
  entries: readonly SeoMeaningEntry[];
  locale: Locale;
  labels: AlmanacCatalogLabels;
  shopLabels: ShopLabels;
}) {
  const isRu = locale === "ru";

  const [mode, setMode] = useState<TopMode>("collections");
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
    const syncModeFromUrl = () => {
      if (!active) return;
      const params = new URLSearchParams(window.location.search);
      const wantsShop =
        window.location.hash === "#shop" ||
        params.get("tab") === "shop" ||
        params.has("handoff") ||
        params.has("deck");
      if (wantsShop) setMode("shop");
    };
    void Promise.resolve().then(() => {
      if (!active) return;
      setTarotDeck(readStoredDeck("tarot"));
      setRunePack(readStoredDeck("runes"));
      setLenormandPack(readStoredDeck("lenormand"));
      syncModeFromUrl();
    });
    window.addEventListener("hashchange", syncModeFromUrl);
    return () => {
      active = false;
      window.removeEventListener("hashchange", syncModeFromUrl);
    };
  }, []);

  const switchMode = (next: TopMode) => {
    setMode(next);
    if (typeof window !== "undefined") {
      const targetHash = next === "shop" ? "#shop" : "";
      const url = `${window.location.pathname}${window.location.search}${targetHash}`;
      window.history.replaceState(null, "", url);
    }
  };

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

  const systems: {
    id: SystemFilter;
    label: string;
    count: (n: Record<SeoSystem, number>) => number;
  }[] = [
    { id: "all", label: labels.systemAll, count: (n) => n.tarot + n.lenormand + n.runes },
    { id: "tarot", label: labels.systemTarot, count: (n) => n.tarot },
    { id: "lenormand", label: labels.systemLenormand, count: (n) => n.lenormand },
    { id: "runes", label: labels.systemRunes, count: (n) => n.runes },
  ];

  const elementLabels: Record<AlmanacElement, string> = {
    fire: labels.elementFire,
    water: labels.elementWater,
    air: labels.elementAir,
    earth: labels.elementEarth,
  };

  const availableGroups = useMemo(() => {
    if (system === "all") return [];
    const map = new Map<string, number>();
    for (const e of entries) {
      if (e.system !== system) continue;
      const g = isRu ? e.categoryRu : getEntryGroup(e);
      map.set(g, (map.get(g) ?? 0) + 1);
    }
    return Array.from(map.entries());
  }, [entries, system, isRu]);

  const showElements = system !== "lenormand";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (system !== "all" && entry.system !== system) return false;
      const entryGroup = isRu ? entry.categoryRu : getEntryGroup(entry);
      if (group !== "all" && entryGroup !== group) return false;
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
  }, [entries, system, group, element, showElements, query, isRu]);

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
    tarot: { title: labels.tarotTitle, subtitle: labels.tarotSub },
    lenormand: { title: labels.lenormandTitle, subtitle: labels.lenormandSub },
    runes: { title: labels.runesTitle, subtitle: labels.runesSub },
  };

  return (
    <div className="almanac-catalog">
      {/* Primary Top-Level Switcher: COLLECTIONS — SHOP */}
      <div className="almanac-mode-bar">
        <div
          className="almanac-mode-switcher"
          role="tablist"
          aria-label={`${labels.tabCollections} / ${labels.tabShop}`}
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "collections"}
            className={`almanac-mode-btn ${mode === "collections" ? "is-active" : ""}`}
            onClick={() => switchMode("collections")}
          >
            {labels.tabCollections}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "shop"}
            className={`almanac-mode-btn ${mode === "shop" ? "is-active" : ""}`}
            onClick={() => switchMode("shop")}
          >
            {labels.tabShop}
          </button>
        </div>
      </div>

      {mode === "shop" ? (
        <div className="almanac-shop-panel">
          <ShopClient labels={shopLabels} />
        </div>
      ) : (
        <>
          {/* Pinned App-Style Controls Bar */}
          <div className="almanac-controls">
            <div
              className="almanac-segmented"
              role="tablist"
              aria-label={labels.tabCollections}
            >
              {systems.map((tab) => {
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

            {/* Deck Selector Bar (Tarot Tales #1 default + all app decks) */}
            {system === "all" || system === "tarot" ? (
              <div className="almanac-deck-bar" role="group" aria-label={labels.deckTarot}>
                <span className="almanac-deck-label">{labels.deckTarot}</span>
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
              <div className="almanac-deck-bar" role="group" aria-label={labels.deckRunes}>
                <span className="almanac-deck-label">{labels.deckRunes}</span>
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
                aria-label={labels.deckLenormand}
              >
                <span className="almanac-deck-label">{labels.deckLenormand}</span>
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
                      {pack.badge ? (
                        <span className="almanac-deck-tag">{pack.badge}</span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="almanac-toolbar-row">
              {showElements ? (
                <div className="almanac-elements" role="group">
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
                        <span>{elementLabels[el]}</span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              <label className="almanac-search-wrap">
                <span className="u-visually-hidden">{labels.searchPlaceholder}</span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={labels.searchPlaceholder}
                  className="almanac-search"
                />
              </label>
            </div>

            {availableGroups.length > 0 ? (
              <div className="almanac-chips" role="group">
                <button
                  type="button"
                  className={`almanac-chip ${group === "all" ? "is-active" : ""}`}
                  onClick={() => setGroup("all")}
                >
                  {labels.allGroup} ({counts[system as SeoSystem]})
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
              <p>{labels.empty}</p>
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
                {labels.resetFilters}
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
                  className={`almanac-grid ${
                    sys === "tarot" || (sys === "lenormand" && lenormandPack === "porcelain_petit")
                      ? "almanac-grid--tarot"
                      : ""
                  }`}
                >
                  {items.map((item) => {
                    const el = getEntryElement(item);
                    const elMeta = el ? ELEMENT_META[el] : null;
                    const primaryName = isRu ? item.nameRu : item.nameEn;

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
                              alt={primaryName}
                              loading="lazy"
                              decoding="async"
                              className="almanac-card-img"
                            />
                            {elMeta && el ? (
                              <span
                                className={`almanac-pill almanac-pill--float almanac-pill--${el}`}
                                title={elementLabels[el]}
                              >
                                <img src={elMeta.icon} alt="" width={11} height={11} />
                              </span>
                            ) : null}
                          </div>
                          <div className="almanac-card-caption">
                            <h3 className="almanac-card-title">{primaryName}</h3>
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
                            <h3 className="almanac-card-title">{primaryName}</h3>
                          </div>
                        </a>
                      );
                    }

                    // New White Porcelain Petit Lenormand deck (app 1:1 parity)
                    if (lenormandPack === "porcelain_petit") {
                      const inset = LENORMAND_INSETS[item.id] ?? {
                        label: item.glyph,
                        isRed: false,
                      };
                      const numStr = String(item.id).padStart(2, "0");
                      return (
                        <a
                          key={`lenormand-${item.slug}`}
                          href={`/meanings/lenormand/${item.slug}/`}
                          className="almanac-card almanac-card--porcelain"
                        >
                          <div className="almanac-porcelain-plate">
                            <div className="almanac-porcelain-top">
                              <span className="almanac-porcelain-num">{numStr}</span>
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
                            <span className="almanac-porcelain-title">
                              {primaryName}
                            </span>
                          </div>
                        </a>
                      );
                    }

                    // Classic dark engraved Lenormand plates
                    const kws = isRu ? item.keywordsRu : item.keywordsEn;
                    return (
                      <a
                        key={`lenormand-${item.slug}`}
                        href={`/meanings/lenormand/${item.slug}/`}
                        className={`almanac-card almanac-card--lenormand almanac-lenormand--${lenormandPack}`}
                      >
                        <div className="almanac-lenormand-plate">
                          <span className="almanac-lenormand-num">{item.glyph}</span>
                          <span className="almanac-lenormand-name">{primaryName}</span>
                          <span className="almanac-lenormand-kw">
                            {kws.slice(0, 2).join(" · ")}
                          </span>
                        </div>
                      </a>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </>
      )}
    </div>
  );
}

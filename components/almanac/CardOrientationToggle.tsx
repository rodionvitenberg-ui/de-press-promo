"use client";

import { useEffect, useState } from "react";
import type { SeoSystem } from "@/lib/seo-meanings";
import type { AlmanacElement } from "@/lib/almanac-meta";
import { ELEMENT_META } from "@/lib/almanac-meta";
import {
  ALMANAC_LENORMAND_PACKS,
  ALMANAC_RUNE_PACKS,
  ALMANAC_TAROT_DECKS,
  DEFAULT_LENORMAND_PACK_ID,
  DEFAULT_RUNE_PACK_ID,
  DEFAULT_TAROT_DECK_ID,
  readStoredDeck,
  runeStoneImageUrl,
  tarotBackImageUrl,
  tarotCardImageUrl,
  writeStoredDeck,
} from "@/lib/almanac-decks";

type Props = {
  id: number;
  system: SeoSystem;
  glyph: string;
  nameEn: string;
  nameRu: string;
  categoryEn: string;
  element: AlmanacElement | null;
  primaryEn: string;
  primaryRu: string;
  shadowEn: string;
  shadowRu: string;
  keywordsEn: string[];
  keywordsRu: string[];
  extraTitleEn: string;
  extraTitleRu: string;
  extraEn: string;
  extraRu: string;
  combinationsEn: string[];
  combinationsRu: string[];
  timingEn: string;
  timingRu: string;
};

export default function CardOrientationToggle(props: Props) {
  const reversible = Boolean(props.shadowEn);
  const [reversed, setReversed] = useState(false);
  const [showBack, setShowBack] = useState(false);
  const [isMoonlit, setIsMoonlit] = useState(false);

  const defaultDeck =
    props.system === "tarot"
      ? DEFAULT_TAROT_DECK_ID
      : props.system === "runes"
        ? DEFAULT_RUNE_PACK_ID
        : DEFAULT_LENORMAND_PACK_ID;
  const [deckId, setDeckId] = useState<string>(defaultDeck);

  useEffect(() => {
    let active = true;
    const syncTheme = () => {
      if (!active) return;
      setIsMoonlit(document.documentElement.dataset.sanctuary === "moonlit");
    };
    void Promise.resolve().then(() => {
      if (!active) return;
      setDeckId(readStoredDeck(props.system));
      syncTheme();
    });
    window.addEventListener("tt:themechange", syncTheme);
    return () => {
      active = false;
      window.removeEventListener("tt:themechange", syncTheme);
    };
  }, [props.system]);

  const selectDeck = (next: string) => {
    setDeckId(next);
    setShowBack(false);
    writeStoredDeck(props.system, next);
  };

  const reversedLabel = props.system === "runes" ? "MERKSTAVE" : "REVERSED";
  const elMeta = props.element ? ELEMENT_META[props.element] : null;
  const backUrl =
    props.system === "tarot" ? tarotBackImageUrl(deckId, isMoonlit) : null;
  const activeRuneStyle =
    ALMANAC_RUNE_PACKS.find((p) => p.id === deckId) ?? ALMANAC_RUNE_PACKS[0];

  return (
    <div className="almanac-inspector">
      {/* Inline Deck / Style Selector */}
      <div className="almanac-detail-decks" role="group" aria-label="Deck selector">
        {props.system === "tarot"
          ? ALMANAC_TAROT_DECKS.map((d) => (
              <button
                key={d.id}
                type="button"
                aria-pressed={deckId === d.id}
                className={`almanac-deck-pill ${deckId === d.id ? "is-active" : ""}`}
                onClick={() => selectDeck(d.id)}
              >
                <span>{d.name}</span>
                {d.badge ? (
                  <span className="almanac-deck-tag">{d.badge}</span>
                ) : null}
              </button>
            ))
          : props.system === "runes"
            ? ALMANAC_RUNE_PACKS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={deckId === p.id}
                  className={`almanac-deck-pill ${deckId === p.id ? "is-active" : ""}`}
                  onClick={() => selectDeck(p.id)}
                >
                  <span>{p.name}</span>
                </button>
              ))
            : ALMANAC_LENORMAND_PACKS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={deckId === p.id}
                  className={`almanac-deck-pill ${deckId === p.id ? "is-active" : ""}`}
                  onClick={() => selectDeck(p.id)}
                >
                  <span>{p.name}</span>
                </button>
              ))}
      </div>

      {/* Real Artwork Card Preview (180° upright/reversed + optional adaptive card back) */}
      <div className="almanac-medallion-stage">
        {props.system === "tarot" ? (
          <div
            className={`almanac-art-preview ${
              deckId === "tarottree" ? "almanac-art-preview--native" : ""
            } ${reversed && !showBack ? "is-reversed" : ""}`}
            onClick={() => {
              if (backUrl) setShowBack((v) => !v);
            }}
            role={backUrl ? "button" : undefined}
            tabIndex={backUrl ? 0 : undefined}
            title={backUrl ? "Click to flip card back / front" : undefined}
            onKeyDown={(e) => {
              if (backUrl && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                setShowBack((v) => !v);
              }
            }}
          >
            <img
              src={
                showBack && backUrl
                  ? backUrl
                  : tarotCardImageUrl(deckId, props.id)
              }
              alt={
                showBack
                  ? `${props.nameEn} — card back`
                  : `${props.nameEn} (${deckId})`
              }
              className="almanac-art-preview-img"
            />
          </div>
        ) : props.system === "runes" ? (
          <div
            className={`almanac-rune-preview ${reversed ? "is-reversed" : ""}`}
          >
            <img
              src={runeStoneImageUrl(deckId, props.id)}
              alt={props.nameEn}
              className="almanac-rune-preview-stone"
            />
            <span
              className="almanac-rune-preview-glyph"
              style={{
                color: activeRuneStyle.glyphColor,
                textShadow: `0 0 22px ${activeRuneStyle.glowColor}, 0 3px 5px rgba(0,0,0,0.9)`,
              }}
            >
              {props.glyph}
            </span>
          </div>
        ) : (
          <div
            className={`almanac-medallion almanac-lenormand--${deckId} ${
              reversed ? "is-reversed" : ""
            }`}
          >
            <span className="almanac-medallion-corner almanac-medallion-corner--tl">
              {props.glyph}
            </span>
            <div className="almanac-medallion-center">
              {elMeta ? (
                <img
                  src={elMeta.icon}
                  alt={elMeta.labelEn}
                  width={34}
                  height={34}
                  className="almanac-medallion-el"
                />
              ) : null}
              <span className="almanac-medallion-glyph">{props.glyph}</span>
              <span className="almanac-medallion-name">{props.nameEn}</span>
              <span className="almanac-medallion-sub">{props.nameRu}</span>
            </div>
            <span className="almanac-medallion-corner almanac-medallion-corner--br">
              {props.glyph}
            </span>
          </div>
        )}
      </div>

      {/* Orientation Segmented Control + Card Back Flip Button */}
      <div className="almanac-orient-wrap">
        {reversible ? (
          <div
            className="almanac-segmented almanac-segmented--compact"
            role="tablist"
          >
            <button
              type="button"
              role="tab"
              aria-selected={!reversed}
              className={`almanac-seg-btn ${!reversed ? "is-active" : ""}`}
              onClick={() => {
                setReversed(false);
                setShowBack(false);
              }}
            >
              UPRIGHT
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={reversed}
              className={`almanac-seg-btn ${reversed ? "is-active" : ""}`}
              onClick={() => {
                setReversed(true);
                setShowBack(false);
              }}
            >
              {reversedLabel}
            </button>
          </div>
        ) : (
          <div className="almanac-orient-static">
            <span className="almanac-chip is-active">UPRIGHT</span>
          </div>
        )}

        {backUrl ? (
          <button
            type="button"
            className={`almanac-chip ${showBack ? "is-active" : ""}`}
            onClick={() => setShowBack((v) => !v)}
          >
            {showBack ? "SHOW FACE" : "CARD BACK"}
          </button>
        ) : null}
      </div>

      {/* Core Glass Meaning Panel (both upright & shadow stay in SSR DOM for SEO) */}
      <article className="almanac-glass-panel">
        <div
          className={`almanac-meaning-block ${reversed ? "is-dimmed" : "is-primary"}`}
        >
          <p className="almanac-eyebrow">
            {props.system === "lenormand" ? "CORE MEANING" : "UPRIGHT MEANING"}
          </p>
          <p className="almanac-body">{props.primaryEn}</p>
          <p className="almanac-body-ru">{props.primaryRu}</p>
        </div>

        {props.shadowEn ? (
          <div
            className={`almanac-meaning-block almanac-meaning-block--shadow ${
              reversed ? "is-primary" : "is-dimmed"
            }`}
          >
            <p className="almanac-eyebrow">{reversedLabel}</p>
            <p className="almanac-body">{props.shadowEn}</p>
            <p className="almanac-body-ru">{props.shadowRu}</p>
          </div>
        ) : null}

        <div className="almanac-panel-divider" />

        <div className="almanac-meta-block">
          <p className="almanac-eyebrow">KEYWORDS</p>
          <p className="almanac-keywords">
            {props.keywordsEn.map((k) => k.toUpperCase()).join(" · ")}
          </p>
          {props.keywordsRu.length > 0 ? (
            <p className="almanac-keywords-ru">
              {props.keywordsRu.join(" · ")}
            </p>
          ) : null}
        </div>

        {props.combinationsEn.length > 0 ? (
          <div className="almanac-meta-block">
            <p className="almanac-eyebrow">COMBINATIONS</p>
            <ul className="almanac-combos">
              {props.combinationsEn.map((combo, i) => (
                <li key={combo}>
                  <span>{combo}</span>
                  {props.combinationsRu[i] ? (
                    <span className="almanac-combo-ru">
                      {" "}
                      — {props.combinationsRu[i]}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {props.timingEn ? (
          <div className="almanac-meta-block">
            <p className="almanac-eyebrow">TIMING</p>
            <p className="almanac-body">
              {props.timingEn}
              {props.timingRu ? ` · ${props.timingRu}` : ""}
            </p>
          </div>
        ) : null}

        {props.extraEn ? (
          <div className="almanac-reflection-block">
            <p className="almanac-eyebrow">
              {props.extraTitleEn || "THE QUESTION TO SIT WITH"}
            </p>
            <blockquote className="almanac-reflection">
              {props.extraEn}
            </blockquote>
            {props.extraRu ? (
              <p className="almanac-reflection-ru">{props.extraRu}</p>
            ) : null}
          </div>
        ) : null}
      </article>
    </div>
  );
}

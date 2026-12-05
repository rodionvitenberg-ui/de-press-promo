"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/core";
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
  LENORMAND_INSETS,
  readStoredDeck,
  runeStoneImageUrl,
  tarotBackImageUrl,
  tarotCardImageUrl,
  writeStoredDeck,
} from "@/lib/almanac-decks";

export type CardDetailLabels = {
  upright: string;
  reversed: string;
  merkstave: string;
  showFace: string;
  cardBack: string;
  coreMeaning: string;
  uprightMeaning: string;
  keywords: string;
  combinations: string;
  timing: string;
  reflection: string;
};

type Props = {
  locale: Locale;
  labels: CardDetailLabels;
  id: number;
  system: SeoSystem;
  glyph: string;
  nameEn: string;
  nameRu: string;
  categoryEn: string;
  categoryRu: string;
  element: AlmanacElement | null;
  elementLabel: string | null;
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
  const isRu = props.locale === "ru";
  const displayName = isRu ? props.nameRu : props.nameEn;
  const primaryText = isRu ? props.primaryRu : props.primaryEn;
  const shadowText = isRu ? props.shadowRu : props.shadowEn;
  const keywords = isRu ? props.keywordsRu : props.keywordsEn;
  const combinations = isRu ? props.combinationsRu : props.combinationsEn;
  const timing = isRu ? props.timingRu : props.timingEn;
  const extraTitle = isRu ? props.extraTitleRu : props.extraTitleEn;
  const extraText = isRu ? props.extraRu : props.extraEn;

  const reversible = Boolean(shadowText);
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

  const reversedLabel =
    props.system === "runes" ? props.labels.merkstave : props.labels.reversed;
  const elMeta = props.element ? ELEMENT_META[props.element] : null;
  const backUrl =
    props.system === "tarot" ? tarotBackImageUrl(deckId, isMoonlit) : null;
  const activeRuneStyle =
    ALMANAC_RUNE_PACKS.find((p) => p.id === deckId) ?? ALMANAC_RUNE_PACKS[0];
  const lenormandInset = LENORMAND_INSETS[props.id] ?? {
    label: props.glyph,
    isRed: false,
  };

  return (
    <div className="almanac-inspector">
      {/* Inline Deck / Style Selector */}
      <div className="almanac-detail-decks" role="group">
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
                  {p.badge ? (
                    <span className="almanac-deck-tag">{p.badge}</span>
                  ) : null}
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
              alt={displayName}
              className="almanac-art-preview-img"
            />
          </div>
        ) : props.system === "runes" ? (
          <div
            className={`almanac-rune-preview ${reversed ? "is-reversed" : ""}`}
          >
            <img
              src={runeStoneImageUrl(deckId, props.id)}
              alt={displayName}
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
        ) : deckId === "porcelain_petit" ? (
          <div className="almanac-porcelain-medallion">
            <div className="almanac-porcelain-top">
              <span className="almanac-porcelain-num">
                {String(props.id).padStart(2, "0")}
              </span>
              <span
                className={`almanac-porcelain-inset ${lenormandInset.isRed ? "is-red" : ""}`}
              >
                {lenormandInset.label}
              </span>
            </div>
            <div className="almanac-porcelain-inner">
              <span
                className={`almanac-porcelain-ring ${lenormandInset.isRed ? "is-red" : ""}`}
              >
                {lenormandInset.label}
              </span>
            </div>
            <span className="almanac-porcelain-title">{displayName}</span>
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
                  alt={props.elementLabel ?? elMeta.labelEn}
                  width={34}
                  height={34}
                  className="almanac-medallion-el"
                />
              ) : null}
              <span className="almanac-medallion-glyph">{props.glyph}</span>
              <span className="almanac-medallion-name">{displayName}</span>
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
              {props.labels.upright}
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
            <span className="almanac-chip is-active">{props.labels.upright}</span>
          </div>
        )}

        {backUrl ? (
          <button
            type="button"
            className={`almanac-chip ${showBack ? "is-active" : ""}`}
            onClick={() => setShowBack((v) => !v)}
          >
            {showBack ? props.labels.showFace : props.labels.cardBack}
          </button>
        ) : null}
      </div>

      {/* Core Glass Meaning Panel */}
      <article className="almanac-glass-panel">
        <div
          className={`almanac-meaning-block ${reversed ? "is-dimmed" : "is-primary"}`}
        >
          <p className="almanac-eyebrow">
            {props.system === "lenormand"
              ? props.labels.coreMeaning
              : props.labels.uprightMeaning}
          </p>
          <p className="almanac-body">{primaryText}</p>
        </div>

        {shadowText ? (
          <div
            className={`almanac-meaning-block almanac-meaning-block--shadow ${
              reversed ? "is-primary" : "is-dimmed"
            }`}
          >
            <p className="almanac-eyebrow">{reversedLabel}</p>
            <p className="almanac-body">{shadowText}</p>
          </div>
        ) : null}

        <div className="almanac-panel-divider" />

        <div className="almanac-meta-block">
          <p className="almanac-eyebrow">{props.labels.keywords}</p>
          <p className="almanac-keywords">
            {keywords.map((k) => k.toUpperCase()).join(" · ")}
          </p>
        </div>

        {combinations.length > 0 ? (
          <div className="almanac-meta-block">
            <p className="almanac-eyebrow">{props.labels.combinations}</p>
            <ul className="almanac-combos">
              {combinations.map((combo) => (
                <li key={combo}>
                  <span>{combo}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {timing ? (
          <div className="almanac-meta-block">
            <p className="almanac-eyebrow">{props.labels.timing}</p>
            <p className="almanac-body">{timing}</p>
          </div>
        ) : null}

        {extraText ? (
          <div className="almanac-reflection-block">
            <p className="almanac-eyebrow">
              {extraTitle || props.labels.reflection}
            </p>
            <blockquote className="almanac-reflection">{extraText}</blockquote>
          </div>
        ) : null}
      </article>
    </div>
  );
}

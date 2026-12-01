"use client";

import { useState } from "react";
import type { SeoSystem } from "@/lib/seo-meanings";
import type { AlmanacElement } from "@/lib/almanac-meta";
import { ELEMENT_META } from "@/lib/almanac-meta";

type Props = {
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

  const reversedLabel = props.system === "runes" ? "MERKSTAVE" : "REVERSED";
  const elMeta = props.element ? ELEMENT_META[props.element] : null;

  return (
    <div className="almanac-inspector">
      {/* Interactive 3D Medallion Preview (mirrors CardDetailSheet 180° flip) */}
      <div className="almanac-medallion-stage">
        <div
          className={`almanac-medallion ${props.element ? `almanac-medallion--${props.element}` : ""} ${
            props.system === "runes" ? "almanac-medallion--rune" : ""
          } ${reversed ? "is-reversed" : ""}`}
        >
          <span className="almanac-medallion-corner almanac-medallion-corner--tl">
            {props.glyph}
          </span>
          <div className="almanac-medallion-center">
            {elMeta ? (
              <img
                src={elMeta.icon}
                alt={elMeta.labelEn}
                width={38}
                height={38}
                className="almanac-medallion-el"
              />
            ) : null}
            <span className="almanac-medallion-glyph">{props.glyph}</span>
            <span className="almanac-medallion-name">{props.nameEn}</span>
            <span className="almanac-medallion-sub">{props.categoryEn}</span>
          </div>
          <span className="almanac-medallion-corner almanac-medallion-corner--br">
            {props.glyph}
          </span>
        </div>
      </div>

      {/* Orientation Segmented Control */}
      <div className="almanac-orient-wrap">
        {reversible ? (
          <div className="almanac-segmented almanac-segmented--compact" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!reversed}
              className={`almanac-seg-btn ${!reversed ? "is-active" : ""}`}
              onClick={() => setReversed(false)}
            >
              UPRIGHT
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={reversed}
              className={`almanac-seg-btn ${reversed ? "is-active" : ""}`}
              onClick={() => setReversed(true)}
            >
              {reversedLabel}
            </button>
          </div>
        ) : (
          <div className="almanac-orient-static">
            <span className="almanac-chip is-active">UPRIGHT</span>
          </div>
        )}
      </div>

      {/* Core Glass Meaning Panel (both upright & shadow stay in SSR DOM for SEO) */}
      <article className="almanac-glass-panel">
        <div className={`almanac-meaning-block ${reversed ? "is-dimmed" : "is-primary"}`}>
          <p className="almanac-eyebrow">
            {props.system === "lenormand" ? "CORE MEANING" : "UPRIGHT MEANING"}
          </p>
          <p className="almanac-body">{props.primaryEn}</p>
          <p className="almanac-body-ru">{props.primaryRu}</p>
        </div>

        {props.shadowEn ? (
          <div className={`almanac-meaning-block almanac-meaning-block--shadow ${reversed ? "is-primary" : "is-dimmed"}`}>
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
                    <span className="almanac-combo-ru"> — {props.combinationsRu[i]}</span>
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

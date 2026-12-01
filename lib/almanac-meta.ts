import type { SeoMeaningEntry, SeoSystem } from "./seo-meanings";

export type AlmanacElement = "fire" | "water" | "air" | "earth";

export const ELEMENT_META: Record<
  AlmanacElement,
  { labelEn: string; labelRu: string; icon: string; colorVar: string }
> = {
  fire: {
    labelEn: "Fire",
    labelRu: "Огонь",
    icon: "/static/assets/icons/elements/fire.svg",
    colorVar: "var(--tt-el-fire)",
  },
  water: {
    labelEn: "Water",
    labelRu: "Вода",
    icon: "/static/assets/icons/elements/water.svg",
    colorVar: "var(--tt-el-water)",
  },
  air: {
    labelEn: "Air",
    labelRu: "Воздух",
    icon: "/static/assets/icons/elements/air.svg",
    colorVar: "var(--tt-el-air)",
  },
  earth: {
    labelEn: "Earth",
    labelRu: "Земля",
    icon: "/static/assets/icons/elements/earth.svg",
    colorVar: "var(--tt-el-earth)",
  },
};

/** Traditional elemental attributions for the 22 Major Arcana (matches app dataset). */
const MAJOR_ARCANA_ELEMENTS: Record<number, AlmanacElement> = {
  0: "air",
  1: "air",
  2: "water",
  3: "earth",
  4: "fire",
  5: "earth",
  6: "air",
  7: "water",
  8: "fire",
  9: "earth",
  10: "fire",
  11: "air",
  12: "water",
  13: "water",
  14: "fire",
  15: "earth",
  16: "fire",
  17: "air",
  18: "water",
  19: "fire",
  20: "fire",
  21: "earth",
};

/** Elder Futhark rune elemental attributions (matches app dataset). */
const RUNE_ELEMENTS: Record<string, AlmanacElement> = {
  fehu: "fire",
  uruz: "earth",
  thurisaz: "fire",
  ansuz: "air",
  raidho: "air",
  kenaz: "fire",
  gebo: "air",
  wunjo: "earth",
  hagalaz: "water",
  nauthiz: "fire",
  isa: "water",
  jera: "earth",
  eihwaz: "earth",
  perthro: "water",
  algiz: "air",
  sowilo: "fire",
  tiwaz: "air",
  berkano: "earth",
  ehwaz: "earth",
  mannaz: "air",
  laguz: "water",
  ingwaz: "earth",
  dagaz: "fire",
  othala: "earth",
};

export function getEntryElement(entry: SeoMeaningEntry): AlmanacElement | null {
  const cat = entry.categoryEn.toLowerCase();
  if (cat.includes("fire") || cat.includes("wands")) return "fire";
  if (cat.includes("water") || cat.includes("cups")) return "water";
  if (cat.includes("air") || cat.includes("swords")) return "air";
  if (cat.includes("earth") || cat.includes("pentacles")) return "earth";
  if (entry.system === "tarot" && entry.id >= 0 && entry.id <= 21) {
    return MAJOR_ARCANA_ELEMENTS[entry.id] ?? null;
  }
  if (entry.system === "runes") {
    return RUNE_ELEMENTS[entry.slug] ?? null;
  }
  return null;
}

export function getEntryGroup(entry: SeoMeaningEntry): string {
  const head = entry.categoryEn.split("·")[0]?.trim() || entry.categoryEn;
  return head;
}

export function systemDisplayName(system: SeoSystem): { en: string; ru: string } {
  switch (system) {
    case "tarot":
      return { en: "Tarot", ru: "Таро" };
    case "lenormand":
      return { en: "Lenormand", ru: "Ленорман" };
    case "runes":
      return { en: "Runes", ru: "Руны" };
  }
}

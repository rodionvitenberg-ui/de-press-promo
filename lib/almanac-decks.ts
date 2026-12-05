import type { SeoSystem } from "./seo-meanings";

export type AlmanacTarotDeck = {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  hasBack: boolean;
  hasMoonlitBack?: boolean;
};

export type AlmanacRunePack = {
  id: string;
  name: string;
  glyphColor: string;
  glowColor: string;
};

export type AlmanacLenormandPack = {
  id: string;
  name: string;
  badge?: string;
};

export type LenormandInset = {
  label: string;
  isRed: boolean;
};

/** Authentic 36-card Blue Owl playing-card insets (1 Rider .. 36 Cross). */
export const LENORMAND_INSETS: Record<number, LenormandInset> = {
  1: { label: "9♥", isRed: true },
  2: { label: "6♦", isRed: true },
  3: { label: "10♠", isRed: false },
  4: { label: "K♥", isRed: true },
  5: { label: "7♥", isRed: true },
  6: { label: "K♣", isRed: false },
  7: { label: "Q♣", isRed: false },
  8: { label: "9♦", isRed: true },
  9: { label: "Q♠", isRed: false },
  10: { label: "J♦", isRed: true },
  11: { label: "J♣", isRed: false },
  12: { label: "7♦", isRed: true },
  13: { label: "J♠", isRed: false },
  14: { label: "9♣", isRed: false },
  15: { label: "10♣", isRed: false },
  16: { label: "6♥", isRed: true },
  17: { label: "Q♥", isRed: true },
  18: { label: "10♥", isRed: true },
  19: { label: "6♠", isRed: false },
  20: { label: "8♠", isRed: false },
  21: { label: "8♣", isRed: false },
  22: { label: "Q♦", isRed: true },
  23: { label: "7♣", isRed: false },
  24: { label: "J♥", isRed: true },
  25: { label: "A♣", isRed: false },
  26: { label: "10♦", isRed: true },
  27: { label: "7♠", isRed: false },
  28: { label: "A♥", isRed: true },
  29: { label: "A♠", isRed: false },
  30: { label: "K♠", isRed: false },
  31: { label: "A♦", isRed: true },
  32: { label: "8♥", isRed: true },
  33: { label: "8♦", isRed: true },
  34: { label: "K♦", isRed: true },
  35: { label: "9♠", isRed: false },
  36: { label: "6♣", isRed: false },
};

/**
 * Tarot decks in exact app order (`tarottree` is Tarot Tales' native #1 default).
 */
export const ALMANAC_TAROT_DECKS: readonly AlmanacTarotDeck[] = [
  {
    id: "tarottree",
    name: "Tarot Tales",
    subtitle: "Original · Reimagined Waite",
    badge: "ORIGINAL",
    hasBack: true,
    hasMoonlitBack: true,
  },
  {
    id: "rider_waite",
    name: "Rider-Waite",
    subtitle: "1909 Classic",
    hasBack: true,
  },
  {
    id: "soimoi",
    name: "SOMOI Tarot",
    subtitle: "Mike Koz · CC BY 4.0",
    hasBack: true,
  },
  {
    id: "marseille",
    name: "Tarot de Marseille",
    subtitle: "Classic French Pattern",
    hasBack: false,
  },
  {
    id: "vieville",
    name: "Jacques Viéville",
    subtitle: "Paris, c. 1650",
    hasBack: true,
  },
];

export const ALMANAC_RUNE_PACKS: readonly AlmanacRunePack[] = [
  {
    id: "obsidian_lavender",
    name: "Obsidian Lavender",
    glyphColor: "#E9D5FF",
    glowColor: "rgba(167, 139, 250, 0.72)",
  },
  {
    id: "nordic_bone",
    name: "Nordic Bone",
    glyphColor: "#FDE68A",
    glowColor: "rgba(245, 158, 11, 0.65)",
  },
  {
    id: "blood_jasper",
    name: "Blood Jasper",
    glyphColor: "#FECACA",
    glowColor: "rgba(249, 115, 22, 0.68)",
  },
  {
    id: "moss_agate",
    name: "Moss Agate",
    glyphColor: "#D1FAE5",
    glowColor: "rgba(52, 211, 153, 0.65)",
  },
];

export const ALMANAC_LENORMAND_PACKS: readonly AlmanacLenormandPack[] = [
  { id: "porcelain_petit", name: "Petit Lenormand", badge: "NEW" },
  { id: "antique_petit", name: "Antique Petit" },
  { id: "obsidian_gilded", name: "Obsidian Gilded" },
  { id: "botanical_noir", name: "Botanical Noir" },
];

export const DEFAULT_TAROT_DECK_ID = ALMANAC_TAROT_DECKS[0].id;
export const DEFAULT_RUNE_PACK_ID = ALMANAC_RUNE_PACKS[0].id;
export const DEFAULT_LENORMAND_PACK_ID = ALMANAC_LENORMAND_PACKS[0].id;

export function tarotCardImageUrl(deckId: string, cardId: number): string {
  const padded = String(cardId).padStart(2, "0");
  return `/static/assets/decks/${deckId}/${padded}.webp`;
}

export function tarotBackImageUrl(
  deckId: string,
  isMoonlit: boolean,
): string | null {
  const deck = ALMANAC_TAROT_DECKS.find((d) => d.id === deckId);
  if (!deck || !deck.hasBack) return null;
  if (isMoonlit && deck.hasMoonlitBack) {
    return `/static/assets/decks/${deckId}/back_moonlit.webp`;
  }
  return `/static/assets/decks/${deckId}/back.webp`;
}

/** Exact deterministic rune stone texture mapping from Flutter `RunePack`. */
export function runeStoneImageUrl(packId: string, runeId: number): string {
  const variant = ((runeId * 7 + 3) % 5 + 5) % 5;
  return `/static/assets/runes/${packId}/stone_${variant}.webp`;
}

function storageKey(system: SeoSystem): string {
  return `tt-almanac-deck-${system}`;
}

export function readStoredDeck(system: SeoSystem): string {
  const fallback =
    system === "tarot"
      ? DEFAULT_TAROT_DECK_ID
      : system === "runes"
        ? DEFAULT_RUNE_PACK_ID
        : DEFAULT_LENORMAND_PACK_ID;
  if (typeof window === "undefined") return fallback;
  try {
    const saved = window.localStorage.getItem(storageKey(system));
    if (!saved) return fallback;
    if (system === "tarot" && ALMANAC_TAROT_DECKS.some((d) => d.id === saved)) {
      return saved;
    }
    if (system === "runes" && ALMANAC_RUNE_PACKS.some((p) => p.id === saved)) {
      return saved;
    }
    if (
      system === "lenormand" &&
      ALMANAC_LENORMAND_PACKS.some((p) => p.id === saved)
    ) {
      return saved;
    }
  } catch {
    /* ignore storage errors */
  }
  return fallback;
}

export function writeStoredDeck(system: SeoSystem, deckId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(storageKey(system), deckId);
  } catch {
    /* ignore */
  }
}

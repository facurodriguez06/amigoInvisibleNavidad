import { randomInt } from "node:crypto";
import { VIDEO_DARE_CHALLENGES } from "./dare-media";

export type DareCategory =
  | "KARAOKE"
  | "BAILE"
  | "RAP"
  | "ANECDOTA"
  | "BRINDIS"
  | "IMITACION"
  | "DESAFIO"
  | "PERSONALIZADA";

export interface DareItem {
  category: DareCategory;
  text: string;
}

export const DARE_CATEGORY_LABELS: Record<DareCategory, string> = {
  KARAOKE: "Karaoke 30s",
  BAILE: "Baile con video",
  RAP: "Freestyle / Rap",
  ANECDOTA: "Show",
  BRINDIS: "Brindis",
  IMITACION: "Actuación",
  DESAFIO: "Show",
  PERSONALIZADA: "Reto especial",
};

const VIDEO_DARES: readonly DareItem[] = VIDEO_DARE_CHALLENGES.map((item) => ({
  category: item.category,
  text: item.dareText,
}));

// === 16-19: ACTUACIÓN Y SHOW ===
const PARTY_SHOW_DARES: readonly DareItem[] = [
  {
    category: "IMITACION",
    text: "Relata durante 15 segundos cómo vas a abrir tu regalo como si fuera el gol en el minuto 90 de la final del Mundial.",
  },
  {
    category: "IMITACION",
    text: "Declárale tu amor eterno a un vaso o botella de la mesa durante 15 segundos con llanto dramático de telenovela.",
  },
  {
    category: "DESAFIO",
    text: "Haz un desfile de pasarela de supermodelo de punta a punta del salón durante 15 segundos con pose final y beso a la cámara.",
  },
  {
    category: "IMITACION",
    text: "Agarra el primer objeto que tengas a mano y véndelo a los gritos durante 20 segundos como vendedor de colectivo anunciando el mejor invento del siglo.",
  },
];

export const BUILTIN_CHRISTMAS_DARES: readonly DareItem[] = [
  ...VIDEO_DARES,
  ...PARTY_SHOW_DARES,
];

export function buildDarePool(customDares: readonly string[]): DareItem[] {
  const customItems: DareItem[] = customDares
    .map((text) => text.trim())
    .filter((text) => text.length >= 4)
    .map((text) => ({
      category: "PERSONALIZADA" as const,
      text,
    }));

  return [...customItems, ...BUILTIN_CHRISTMAS_DARES];
}

function shuffleItems<T>(items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function pickDaresForAssignments(
  count: number,
  customDares: readonly string[]
): DareItem[] {
  const pool = buildDarePool(customDares);
  const customItems = pool.filter((d) => d.category === "PERSONALIZADA");

  // Interleave video challenges (dances, karaokes, rap beats) with acting/show dares
  const shuffledVideos = shuffleItems(VIDEO_DARES);
  const shuffledShow = shuffleItems(PARTY_SHOW_DARES);

  const interleavedBuiltIn: DareItem[] = [];
  let v = 0;
  let s = 0;
  while (v < shuffledVideos.length || s < shuffledShow.length) {
    if (v < shuffledVideos.length) interleavedBuiltIn.push(shuffledVideos[v++]);
    if (v < shuffledVideos.length) interleavedBuiltIn.push(shuffledVideos[v++]);
    if (v < shuffledVideos.length) interleavedBuiltIn.push(shuffledVideos[v++]);
    if (s < shuffledShow.length) interleavedBuiltIn.push(shuffledShow[s++]);
  }

  const ordered = [...shuffleItems(customItems), ...interleavedBuiltIn];
  const result: DareItem[] = [];
  for (let i = 0; i < count; i++) {
    result.push(ordered[i % ordered.length]);
  }
  return result;
}

export function pickAlternateDare(
  currentText: string | null,
  customDares: readonly string[]
): DareItem {
  const pool = buildDarePool(customDares);
  const candidates = pool.filter((item) => item.text !== currentText);
  const source = candidates.length > 0 ? candidates : pool;
  return source[randomInt(0, source.length)];
}

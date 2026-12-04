import { randomInt } from "node:crypto";
import { VIDEO_DARE_CHALLENGES } from "./dare-media";
import { KARAOKE_SONGS } from "./karaoke";

export type DareCategory =
  | "KARAOKE"
  | "BAILE"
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
  ANECDOTA: "Show",
  BRINDIS: "Brindis",
  IMITACION: "Imitación",
  DESAFIO: "Desafío",
  PERSONALIZADA: "Reto especial",
};

const VIDEO_DARES: readonly DareItem[] = VIDEO_DARE_CHALLENGES.map((item) => ({
  category: item.category,
  text: item.dareText,
}));

const CHRISTMAS_KARAOKE_DARES: readonly DareItem[] = KARAOKE_SONGS.slice(
  0,
  2
).map((song) => ({
  category: "KARAOKE" as const,
  text: song.dareText,
}));

const PARTY_SHOW_DARES: readonly DareItem[] = [
  {
    category: "IMITACION",
    text: "Relata durante 15 segundos cómo vas a abrir tu regalo como si fuera el gol del Mundial en el último minuto.",
  },
  {
    category: "IMITACION",
    text: "Declárale tu amor eterno a un vaso de la mesa durante 15 segundos con lágrimas y drama de telenovela.",
  },
  {
    category: "DESAFIO",
    text: "Haz una pasarela de modelo profesional de punta a punta del salón con pose final dramática y beso a la cámara.",
  },
  {
    category: "IMITACION",
    text: "Vende el primer objeto que tengas al alcance durante 20 segundos como vendedor ambulante anunciando el mejor invento del siglo.",
  },
  {
    category: "DESAFIO",
    text: "Mira fijamente a los ojos a la persona que tengas enfrente durante 15 segundos sin reírte mientras toda la mesa intenta tentarte.",
  },
  {
    category: "BAILE",
    text: "Baila durante 20 segundos un lento o cumbia abrazado a una silla como si fuera el amor de tu vida.",
  },
  {
    category: "IMITACION",
    text: "Manda un saludo navideño de 15 segundos imitando a un famoso, conductor de TV o personaje de película.",
  },
  {
    category: "DESAFIO",
    text: "Haz una risa malévola de villano de película durante 10 segundos explicando por qué te mereces el mejor regalo.",
  },
];

export const BUILTIN_CHRISTMAS_DARES: readonly DareItem[] = [
  ...VIDEO_DARES,
  ...PARTY_SHOW_DARES,
  ...CHRISTMAS_KARAOKE_DARES,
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

  // Interleave video challenges (karaokes & reference dances) with party show dares
  // so every group gets an exciting, varied party experience from the very first turn.
  const shuffledVideos = shuffleItems(VIDEO_DARES);
  const shuffledRest = shuffleItems([
    ...PARTY_SHOW_DARES,
    ...CHRISTMAS_KARAOKE_DARES,
  ]);

  const interleavedBuiltIn: DareItem[] = [];
  let v = 0;
  let r = 0;
  while (v < shuffledVideos.length || r < shuffledRest.length) {
    if (v < shuffledVideos.length) interleavedBuiltIn.push(shuffledVideos[v++]);
    if (v < shuffledVideos.length) interleavedBuiltIn.push(shuffledVideos[v++]);
    if (r < shuffledRest.length) interleavedBuiltIn.push(shuffledRest[r++]);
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

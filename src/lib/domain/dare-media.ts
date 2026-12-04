import type { DareCategory } from "./dares";

export type DareMediaKind = "KARAOKE_VIDEO" | "DANCE_VIDEO";

export interface DareVideoChallenge {
  id: string;
  kind: DareMediaKind;
  category: DareCategory;
  title: string;
  subtitle: string;
  youtubeId: string;
  /** Optional start time in seconds so the video jumps straight to the fun part */
  startSec: number;
  durationSec: number;
  dareText: string;
  /** Optional key hint or chorus snippet shown above the video */
  tip?: string;
}

export const VIDEO_DARE_CHALLENGES: readonly DareVideoChallenge[] = [
  // === KARAOKE HITS (30s con letra en pantalla) ===
  {
    id: "karaoke-a-puro-dolor",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "A Puro Dolor — Son By Four",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "EmlJJYKUJ8o",
    startSec: 48,
    durationSec: 30,
    dareText:
      "Canta 30 segundos de «A Puro Dolor» con el karaoke y máximo dramatismo de telenovela.",
    tip: "Arranca directo cerca del estribillo. ¡Dale Play al video y canta con sentimiento!",
  },
  {
    id: "karaoke-ahora-te-puedes-marchar",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "Ahora Te Puedes Marchar — Luis Miguel",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "cCvwZVKXu1g",
    startSec: 18,
    durationSec: 30,
    dareText:
      "Canta 30 segundos de «Ahora Te Puedes Marchar» de Luis Miguel señalando dramáticamente a alguien de la mesa.",
    tip: "Sigue la letra en pantalla con actitud de recital.",
  },
  {
    id: "karaoke-lamento-boliviano",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "Lamento Boliviano — Enanitos Verdes",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "jy8qazh_TiI",
    startSec: 46,
    durationSec: 30,
    dareText:
      "Canta 30 segundos de «Lamento Boliviano» en karaoke tocando guitarra imaginaria.",
    tip: "¡Que toda la mesa haga coros en el estribillo!",
  },
  {
    id: "karaoke-suavemente",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "Suavemente — Elvis Crespo",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "J12-H5MnPFo",
    startSec: 12,
    durationSec: 30,
    dareText:
      "Canta y baila 30 segundos de «Suavemente» siguiendo la letra del karaoke sin perder el ritmo.",
    tip: "Prohibido quedarse quieto mientras cantas.",
  },
  {
    id: "karaoke-de-musica-ligera",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "De Música Ligera — Soda Stereo",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "mjJ-ybMo4ZM",
    startSec: 35,
    durationSec: 30,
    dareText:
      "Canta 30 segundos de «De Música Ligera» con el karaoke como si estuvieras en un estadio lleno.",
    tip: "Cierra con el clásico «¡Gracias totales!».",
  },

  // === BAILES ICÓNICOS CON VIDEO DE REFERENCIA ===
  {
    id: "baile-dame-hombro-bulin47",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Dame Hombro — Bulin 47 (Trend viral)",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "_LmfS2fEQQg",
    startSec: 0,
    durationSec: 20,
    dareText:
      "Baila «Dame Hombro» de Bulin 47 durante 20 segundos siguiendo el video viral de referencia.",
    tip: "¡Suelta los hombros con actitud! Si la mesa se suma, mejor.",
  },
  {
    id: "baile-ruso",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Baile Ruso (Kazachok / Hopak)",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "ExkOmNpzFeU",
    startSec: 8,
    durationSec: 20,
    dareText:
      "Baila como ruso durante 20 segundos (brazos cruzados y patadas) siguiendo el video de referencia.",
    tip: "Mira el video de referencia y dale con toda la energía (sin romper las rodillas).",
  },
  {
    id: "baile-boliviano-caporales",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Caporales — Baile tradicional boliviano",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "d7WdLt54AUI",
    startSec: 12,
    durationSec: 20,
    dareText:
      "Baila Caporales (baile boliviano) durante 20 segundos siguiendo los pasos del video de referencia.",
    tip: "Saca el paso fuerte con energía y brazos en alto.",
  },
  {
    id: "baile-moonwalk",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Moonwalk — Michael Jackson",
    subtitle: "Video de referencia · 15 segundos",
    youtubeId: "pDTvqS2GMVo",
    startSec: 15,
    durationSec: 15,
    dareText:
      "Haz el Moonwalk de Michael Jackson cruzando el salón durante 15 segundos siguiendo el video.",
    tip: "Si patina el piso, mejor. Cierra con una pose clásica.",
  },
  {
    id: "baile-cuarteto",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Cuarteto Cordobés",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "S4S-dh-3yvk",
    startSec: 15,
    durationSec: 20,
    dareText:
      "Tira tus mejores pasos de cuarteto cordobés durante 20 segundos siguiendo el video de referencia.",
    tip: "Si te animas, invita a alguien de la mesa a acompañarte.",
  },
  {
    id: "baile-macarena",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Coreografía de La Macarena",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "Fwyjebzy7Rs",
    startSec: 20,
    durationSec: 20,
    dareText:
      "Baila la coreografía de La Macarena durante 20 segundos con cara totalmente seria, sin reírte.",
    tip: "Si te ríes antes de terminar, hay que repetir el paso final.",
  },
];

export function findVideoChallengeByDareText(
  dareText: string | null | undefined
): DareVideoChallenge | null {
  if (!dareText) return null;
  const normalized = dareText.toLowerCase();
  for (const item of VIDEO_DARE_CHALLENGES) {
    if (dareText === item.dareText) {
      return item;
    }
    const shortTitle = item.title.split("—")[0].trim().toLowerCase();
    if (shortTitle.length >= 4 && normalized.includes(shortTitle)) {
      return item;
    }
  }
  return null;
}

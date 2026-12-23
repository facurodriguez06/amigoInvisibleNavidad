import type { DareCategory } from "./dares";

export type DareMediaKind = "KARAOKE_VIDEO" | "DANCE_VIDEO" | "RAP_BEAT";

export interface DareVideoChallenge {
  id: string;
  kind: DareMediaKind;
  category: DareCategory;
  title: string;
  subtitle: string;
  youtubeId: string;
  /** Start time in seconds so the video jumps straight to the best part */
  startSec: number;
  durationSec: number;
  dareText: string;
  tip?: string;
}

export const VIDEO_DARE_CHALLENGES: readonly DareVideoChallenge[] = [
  // === 1-6: BAILES CON VIDEO DE REFERENCIA ===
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
    tip: "Suelta los hombros con actitud. Si la mesa se suma, mejor.",
  },
  {
    id: "baile-ruso",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Baile Ruso — Kazachok",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "ExkOmNpzFeU",
    startSec: 0,
    durationSec: 20,
    dareText:
      "Baila como ruso (Kazachok) durante 20 segundos con brazos cruzados y patadas siguiendo el video de referencia.",
    tip: "Dale con toda la energía siguiendo el ritmo del video (sin romper las rodillas).",
  },
  {
    id: "baile-boliviano-caporales",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Caporales — Baile boliviano",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "d7WdLt54AUI",
    startSec: 0,
    durationSec: 20,
    dareText:
      "Baila Caporales (baile boliviano) durante 20 segundos sacando los pasos del video de referencia.",
    tip: "Pasos firmes, energía arriba y brazos en alto.",
  },
  {
    id: "baile-moonwalk",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Moonwalk — Michael Jackson",
    subtitle: "Video de referencia · 15 segundos",
    youtubeId: "pDTvqS2GMVo",
    startSec: 0,
    durationSec: 15,
    dareText:
      "Cruza el salón haciendo el Moonwalk de Michael Jackson durante 15 segundos y cierra con una pose clásica.",
    tip: "Si el piso patina, mejor todavía.",
  },
  {
    id: "baile-cuarteto",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "Cuarteto Cordobés",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "S4S-dh-3yvk",
    startSec: 0,
    durationSec: 20,
    dareText:
      "Tira tus mejores pasos de cuarteto cordobés durante 20 segundos siguiendo el video de referencia.",
    tip: "Si te animas, invita a alguien de la mesa a acompañarte.",
  },
  {
    id: "baile-macarena",
    kind: "DANCE_VIDEO",
    category: "BAILE",
    title: "La Macarena sin reírse",
    subtitle: "Video de referencia · 20 segundos",
    youtubeId: "Fwyjebzy7Rs",
    startSec: 0,
    durationSec: 20,
    dareText:
      "Elige a 2 personas de la mesa para que te acompañen y bailen juntos la coreografía de La Macarena durante 20 segundos mirando serios (como en el video de a 3); si alguien se ríe, repiten el giro final.",
    tip: "Son 3 en el video: arma el trío y prohíbanse tentar antes de terminar la vuelta.",
  },

  // === 7-12: KARAOKES DE 30 SEGUNDOS CON LETRA ===
  {
    id: "karaoke-a-puro-dolor",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "A Puro Dolor — Son By Four",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "EmlJJYKUJ8o",
    startSec: 0,
    durationSec: 30,
    dareText:
      "Canta 30 segundos del estribillo de «A Puro Dolor» con el karaoke y drama total de telenovela.",
    tip: "Mano en el pecho y sentimiento al máximo.",
  },
  {
    id: "karaoke-siempre-juntos-canal9",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "Siempre Juntos — El 9 Televida (Especial Mundial)",
    subtitle: "Canta con el video · 30 segundos",
    youtubeId: "ROhztr6FcQ8",
    startSec: 0,
    durationSec: 30,
    dareText:
      "Canta durante 30 segundos el clásico «Siempre Juntos» de El 9 Televida con toda la emoción del Mundial.",
    tip: "Dale Play al spot original y cántalo a todo pulmón (si toda la familia se suma, mejor).",
  },
  {
    id: "karaoke-lamento-boliviano",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "Lamento Boliviano — Enanitos Verdes",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "jy8qazh_TiI",
    startSec: 0,
    durationSec: 30,
    dareText:
      "Canta 30 segundos de «Lamento Boliviano» en karaoke tocando guitarra imaginaria.",
    tip: "Que toda la mesa haga coros en el estribillo.",
  },
  {
    id: "karaoke-suavemente",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "Suavemente — Elvis Crespo",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "J12-H5MnPFo",
    startSec: 0,
    durationSec: 30,
    dareText:
      "Canta y baila 30 segundos de «Suavemente» con el karaoke sin quedarte quieto ni un segundo.",
    tip: "Cero vergüenza: hay que mover las caderas mientras cantas.",
  },
  {
    id: "karaoke-de-musica-ligera",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "De Música Ligera — Soda Stereo",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "mjJ-ybMo4ZM",
    startSec: 0,
    durationSec: 30,
    dareText:
      "Canta 30 segundos de «De Música Ligera» como en un estadio lleno y cierra gritando «¡Gracias totales!».",
    tip: "Levanta los brazos y pide palmas a la mesa.",
  },
  {
    id: "karaoke-bombon-asesino",
    kind: "KARAOKE_VIDEO",
    category: "KARAOKE",
    title: "El Bombón Asesino — Los Palmeras",
    subtitle: "Karaoke con letra · 30 segundos",
    youtubeId: "t_WzCfsgkG0",
    startSec: 0,
    durationSec: 30,
    dareText:
      "Canta 30 segundos del estribillo de «El Bombón Asesino» de Los Palmeras con paso de cumbia incluido.",
    tip: "Acompaña el estribillo con paso de cumbia santafesina.",
  },

  // === 13-15: RAP / FREESTYLE CON BASE DE BEAT EN VIDEO ===
  {
    id: "rap-freestyle-navideno",
    kind: "RAP_BEAT",
    category: "RAP",
    title: "Base Boom Bap 90 BPM — Freestyle navideño",
    subtitle: "Base instrumental · 25 segundos",
    youtubeId: "kQ4Vp-4ucos",
    startSec: 0,
    durationSec: 25,
    dareText:
      "Improvisa un freestyle navideño durante 25 segundos sobre la base de rap hablando de la familia, la comida y los regalos.",
    tip: "Dale Play al beat y no frenes: si te trabas, remata con «¡y punto!».",
  },
  {
    id: "rap-bzrp-session",
    kind: "RAP_BEAT",
    category: "RAP",
    title: "BZRP Music Session en vivo",
    subtitle: "Base estilo BZRP · 25 segundos",
    youtubeId: "tgM0nZvmZx4",
    startSec: 0,
    durationSec: 25,
    dareText:
      "Siéntate en una silla como en una BZRP Music Session y tira 25 segundos de freestyle dedicado a la persona que tienes enfrente.",
    tip: "Usa una cuchara o vaso como micrófono de estudio.",
  },
  {
    id: "rap-nombrando-mesa",
    kind: "RAP_BEAT",
    category: "RAP",
    title: "Batalla de Gallos — Rap de sobremesa",
    subtitle: "Base de batalla · 20 segundos",
    youtubeId: "SZJy7rJPQUI",
    startSec: 0,
    durationSec: 20,
    dareText:
      "Tira rimas durante 20 segundos sobre la base de batalla nombrando al menos a 3 personas de la mesa sin perder el ritmo.",
    tip: "La mesa hace «¡Ooooh!» en cada remate.",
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

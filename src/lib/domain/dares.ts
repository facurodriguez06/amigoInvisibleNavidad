import { randomInt } from "node:crypto";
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
  BAILE: "Baile",
  ANECDOTA: "Anécdota",
  BRINDIS: "Brindis",
  IMITACION: "Imitación",
  DESAFIO: "Desafío",
  PERSONALIZADA: "Reto especial",
};

const KARAOKE_DARES: readonly DareItem[] = KARAOKE_SONGS.map((song) => ({
  category: "KARAOKE" as const,
  text: song.dareText,
}));

export const BUILTIN_CHRISTMAS_DARES: readonly DareItem[] = [
  ...KARAOKE_DARES,
  {
    category: "BAILE",
    text: "Baila durante 10 segundos una coreografía navideña inventada frente a todos.",
  },
  {
    category: "BAILE",
    text: "Haz un paso de baile en cámara lenta mientras todos cuentan hasta cinco.",
  },
  {
    category: "BAILE",
    text: "Baila como si estuvieras abriendo el mejor regalo de tu vida sin usar palabras.",
  },
  {
    category: "ANECDOTA",
    text: "Cuenta en 20 segundos la anécdota más graciosa que te haya pasado en una Navidad.",
  },
  {
    category: "ANECDOTA",
    text: "Confiesa cuál fue el regalo más raro o inesperado que recibiste alguna vez.",
  },
  {
    category: "ANECDOTA",
    text: "Cuenta un momento inolvidable de este año que todavía te haga reír.",
  },
  {
    category: "ANECDOTA",
    text: "Nombra a alguien de la mesa y cuenta un recuerdo divertido que compartieron.",
  },
  {
    category: "BRINDIS",
    text: "Levanta tu copa y haz un brindis rimado de al menos dos versos para toda la mesa.",
  },
  {
    category: "BRINDIS",
    text: "Dedica un brindis dramático de película deseando algo bueno para el año que viene.",
  },
  {
    category: "BRINDIS",
    text: "Haz un brindis agradeciendo en una frase a la persona que está sentada a tu derecha.",
  },
  {
    category: "IMITACION",
    text: "Imita la risa clásica de Papá Noel con voz grave y gesto de trineo durante 5 segundos.",
  },
  {
    category: "IMITACION",
    text: "Actúa como presentador de televisión anunciando que por fin llegó el momento de tu regalo.",
  },
  {
    category: "IMITACION",
    text: "Imita a un reno cansado después de repartir regalos toda la noche.",
  },
  {
    category: "IMITACION",
    text: "Di 'Feliz Navidad' con tres acentos distintos sin reírte.",
  },
  {
    category: "DESAFIO",
    text: "Canta el estribillo de un villancico navideño (o tararéalo con mucho sentimiento).",
  },
  {
    category: "DESAFIO",
    text: "Haz tres cumplidos sinceros en menos de 15 segundos a tres personas distintas de la sala.",
  },
  {
    category: "DESAFIO",
    text: "Adivina en voz alta quién crees que te regaló y explica por qué antes de abrir el sobre.",
  },
  {
    category: "DESAFIO",
    text: "Sostén un brindis imaginario y recita tres deseos para esta noche sin repetir palabras.",
  },
  {
    category: "DESAFIO",
    text: "Di un trabalenguas rápido o inventa un lema oficial para la Navidad de este grupo.",
  },
  {
    category: "DESAFIO",
    text: "Posa como estatua navideña durante 8 segundos mientras el resto decide si aprueba la pose.",
  },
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

export function pickDaresForAssignments(
  count: number,
  customDares: readonly string[]
): DareItem[] {
  const pool = buildDarePool(customDares);
  // Prioritize custom dares first (shuffled), then fill with shuffled built-in dares
  const customItems = pool.filter((d) => d.category === "PERSONALIZADA");
  const builtInItems = pool.filter((d) => d.category !== "PERSONALIZADA");

  const shuffle = <T,>(items: readonly T[]): T[] => {
    const arr = [...items];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = randomInt(0, i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  };

  const orderedCustom = shuffle(customItems);
  const karaokeItems = shuffle(
    builtInItems.filter((d) => d.category === "KARAOKE")
  );
  const otherBuiltIns = shuffle(
    builtInItems.filter((d) => d.category !== "KARAOKE")
  );

  // Interleave karaoke challenges naturally so groups reliably get interactive karaoke rounds
  const mixedBuiltIns: DareItem[] = [];
  let kIdx = 0;
  let oIdx = 0;
  while (kIdx < karaokeItems.length || oIdx < otherBuiltIns.length) {
    if (kIdx < karaokeItems.length && mixedBuiltIns.length % 3 === 0) {
      mixedBuiltIns.push(karaokeItems[kIdx++]);
    } else if (oIdx < otherBuiltIns.length) {
      mixedBuiltIns.push(otherBuiltIns[oIdx++]);
    } else if (kIdx < karaokeItems.length) {
      mixedBuiltIns.push(karaokeItems[kIdx++]);
    }
  }

  const ordered = [...orderedCustom, ...mixedBuiltIns];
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

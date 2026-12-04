export interface KaraokeLyricLine {
  /** Start time in seconds from start of the 30s karaoke clip */
  atSec: number;
  text: string;
}

export interface KaraokeNote {
  /** MIDI note number (60 = C4), null for rest */
  midi: number | null;
  /** Optional harmony / bass MIDI note */
  bass?: number | null;
  /** Duration in beats */
  beats: number;
}

export interface KaraokeSong {
  id: string;
  title: string;
  subtitle: string;
  durationSec: number;
  bpm: number;
  dareText: string;
  lyrics: readonly KaraokeLyricLine[];
  score: readonly KaraokeNote[];
}

export const KARAOKE_SONGS: readonly KaraokeSong[] = [
  {
    id: "navidad-navidad",
    title: "Navidad, Navidad",
    subtitle: "Clásico Jingle Bells · 30 seg",
    durationSec: 30,
    bpm: 132,
    dareText:
      "Canta durante 30 segundos en modo karaoke «Navidad, Navidad» frente a todos.",
    lyrics: [
      { atSec: 0, text: "¡Prepárate! Empieza en 3, 2, 1..." },
      { atSec: 2.2, text: "Navidad, Navidad, hoy es Navidad" },
      { atSec: 5.8, text: "Es un día de alegría y felicidad" },
      { atSec: 9.6, text: "¡Eh! Navidad, Navidad, hoy es Navidad" },
      { atSec: 13.5, text: "Es un día de alegría y felicidad" },
      { atSec: 17.4, text: "Campanas por doquier resuenan sin cesar" },
      { atSec: 21.4, text: "Anuncian con placer que hoy es Navidad" },
      { atSec: 25.4, text: "¡Navidad, Navidad, dulce Navidad!" },
    ],
    score: [
      // 4-beat intro count-in (soft chimes)
      { midi: 72, bass: 48, beats: 1 },
      { midi: 72, bass: null, beats: 1 },
      { midi: 72, bass: 55, beats: 1 },
      { midi: 76, bass: null, beats: 1 },
      // Jingle bells chorus x2
      { midi: 64, bass: 48, beats: 1 },
      { midi: 64, bass: null, beats: 1 },
      { midi: 64, bass: 55, beats: 2 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 64, bass: null, beats: 1 },
      { midi: 64, bass: 55, beats: 2 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 67, bass: null, beats: 1 },
      { midi: 60, bass: 52, beats: 1.5 },
      { midi: 62, bass: null, beats: 0.5 },
      { midi: 64, bass: 48, beats: 4 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 65, bass: null, beats: 1 },
      { midi: 65, bass: 53, beats: 1.5 },
      { midi: 65, bass: null, beats: 0.5 },
      { midi: 65, bass: 48, beats: 1 },
      { midi: 64, bass: null, beats: 1 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 64, bass: 50, beats: 1 },
      { midi: 62, bass: null, beats: 1 },
      { midi: 62, bass: 57, beats: 1 },
      { midi: 64, bass: null, beats: 1 },
      { midi: 62, bass: 55, beats: 2 },
      { midi: 67, bass: 55, beats: 2 },
      // Second half
      { midi: 64, bass: 48, beats: 1 },
      { midi: 64, bass: null, beats: 1 },
      { midi: 64, bass: 55, beats: 2 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 64, bass: null, beats: 1 },
      { midi: 64, bass: 55, beats: 2 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 67, bass: null, beats: 1 },
      { midi: 60, bass: 52, beats: 1.5 },
      { midi: 62, bass: null, beats: 0.5 },
      { midi: 64, bass: 48, beats: 4 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 65, bass: null, beats: 1 },
      { midi: 65, bass: 53, beats: 1.5 },
      { midi: 65, bass: null, beats: 0.5 },
      { midi: 65, bass: 48, beats: 1 },
      { midi: 64, bass: null, beats: 1 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 67, bass: null, beats: 1 },
      { midi: 65, bass: 55, beats: 1 },
      { midi: 62, bass: null, beats: 1 },
      { midi: 60, bass: 48, beats: 4 },
    ],
  },
  {
    id: "noche-de-paz",
    title: "Noche de Paz",
    subtitle: "Villancico clásico · 30 seg",
    durationSec: 30,
    bpm: 94,
    dareText:
      "Canta durante 30 segundos en modo karaoke «Noche de Paz» con toda la emoción navideña.",
    lyrics: [
      { atSec: 0, text: "¡Respira hondo! Empieza en 3, 2, 1..." },
      { atSec: 2.0, text: "Noche de paz, noche de amor" },
      { atSec: 6.0, text: "Todo duerme en derredor" },
      { atSec: 10.0, text: "Entre los astros que esparcen su luz" },
      { atSec: 14.0, text: "Bella anunciando al niñito Jesús" },
      { atSec: 18.2, text: "Brilla la estrella de paz" },
      { atSec: 23.0, text: "Brilla la estrella de paz" },
    ],
    score: [
      // 3-beat intro
      { midi: 67, bass: 48, beats: 1 },
      { midi: 71, bass: null, beats: 1 },
      { midi: 74, bass: 55, beats: 1 },
      // Silent Night
      { midi: 67, bass: 48, beats: 1.5 },
      { midi: 69, bass: null, beats: 0.5 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 64, bass: 48, beats: 3 },
      { midi: 67, bass: 48, beats: 1.5 },
      { midi: 69, bass: null, beats: 0.5 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 64, bass: 48, beats: 3 },
      { midi: 74, bass: 55, beats: 2 },
      { midi: 74, bass: null, beats: 1 },
      { midi: 71, bass: 55, beats: 3 },
      { midi: 72, bass: 48, beats: 2 },
      { midi: 72, bass: null, beats: 1 },
      { midi: 67, bass: 52, beats: 3 },
      { midi: 69, bass: 53, beats: 2 },
      { midi: 69, bass: null, beats: 1 },
      { midi: 72, bass: 53, beats: 1.5 },
      { midi: 71, bass: null, beats: 0.5 },
      { midi: 69, bass: 57, beats: 1 },
      { midi: 67, bass: 48, beats: 1.5 },
      { midi: 69, bass: null, beats: 0.5 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 64, bass: 48, beats: 3 },
      { midi: 74, bass: 55, beats: 2 },
      { midi: 74, bass: null, beats: 1 },
      { midi: 77, bass: 55, beats: 1.5 },
      { midi: 74, bass: null, beats: 0.5 },
      { midi: 71, bass: 59, beats: 1 },
      { midi: 72, bass: 48, beats: 3 },
      { midi: 76, bass: 52, beats: 3 },
      { midi: 72, bass: 48, beats: 1.5 },
      { midi: 67, bass: 55, beats: 0.5 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 67, bass: 55, beats: 1.5 },
      { midi: 65, bass: null, beats: 0.5 },
      { midi: 62, bass: 55, beats: 1 },
      { midi: 60, bass: 48, beats: 3 },
    ],
  },
  {
    id: "te-deseamos-feliz-navidad",
    title: "Te Deseamos Feliz Navidad",
    subtitle: "Vals festivo · 30 seg",
    durationSec: 30,
    bpm: 128,
    dareText:
      "Canta durante 30 segundos en modo karaoke «Te Deseamos Feliz Navidad» señalando a toda la mesa.",
    lyrics: [
      { atSec: 0, text: "¡Todos acompañan con palmas! 3, 2, 1..." },
      { atSec: 1.8, text: "Te deseamos feliz Navidad" },
      { atSec: 5.0, text: "Te deseamos feliz Navidad" },
      { atSec: 8.2, text: "Te deseamos feliz Navidad" },
      { atSec: 11.4, text: "¡Y un próspero Año Nuevo!" },
      { atSec: 15.0, text: "Buenas nuevas traemos a ti y a los tuyos" },
      { atSec: 19.2, text: "Deseamos feliz Navidad y Año Nuevo" },
      { atSec: 23.2, text: "¡Te deseamos feliz Navidad!" },
      { atSec: 26.4, text: "¡Y un próspero Año Nuevo!" },
    ],
    score: [
      // Intro
      { midi: 67, bass: 48, beats: 1 },
      { midi: 71, bass: null, beats: 1 },
      { midi: 74, bass: 55, beats: 1 },
      // We Wish You a Merry Christmas (C major)
      { midi: 60, bass: 48, beats: 1 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 65, bass: null, beats: 0.5 },
      { midi: 67, bass: null, beats: 0.5 },
      { midi: 65, bass: null, beats: 0.5 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 62, bass: 50, beats: 1 },
      { midi: 62, bass: null, beats: 1 },
      { midi: 62, bass: 55, beats: 1 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 67, bass: null, beats: 0.5 },
      { midi: 69, bass: null, beats: 0.5 },
      { midi: 67, bass: null, beats: 0.5 },
      { midi: 65, bass: null, beats: 0.5 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 60, bass: null, beats: 1 },
      { midi: 60, bass: 48, beats: 1 },
      { midi: 69, bass: 57, beats: 1 },
      { midi: 69, bass: null, beats: 0.5 },
      { midi: 71, bass: null, beats: 0.5 },
      { midi: 69, bass: null, beats: 0.5 },
      { midi: 67, bass: null, beats: 0.5 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 62, bass: 50, beats: 1 },
      { midi: 60, bass: 55, beats: 0.5 },
      { midi: 60, bass: null, beats: 0.5 },
      { midi: 62, bass: 55, beats: 1 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 65, bass: 53, beats: 2 },
      // Bridge
      { midi: 60, bass: 48, beats: 1 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 65, bass: null, beats: 1 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 64, bass: 48, beats: 2 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 62, bass: 50, beats: 1 },
      { midi: 60, bass: 48, beats: 2 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 69, bass: 57, beats: 1 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 72, bass: 48, beats: 1 },
      { midi: 60, bass: 48, beats: 1 },
      { midi: 60, bass: 55, beats: 0.5 },
      { midi: 60, bass: null, beats: 0.5 },
      { midi: 62, bass: 55, beats: 1 },
      { midi: 67, bass: 55, beats: 1 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 65, bass: 53, beats: 3 },
    ],
  },
  {
    id: "campana-sobre-campana",
    title: "Campana sobre Campana",
    subtitle: "Villancico tradicional · 30 seg",
    durationSec: 30,
    bpm: 118,
    dareText:
      "Canta durante 30 segundos en modo karaoke «Campana sobre Campana» marcando el ritmo con palmas.",
    lyrics: [
      { atSec: 0, text: "¡Palmas arriba! Empieza en 3, 2, 1..." },
      { atSec: 2.0, text: "Campana sobre campana" },
      { atSec: 5.5, text: "Y sobre campana una" },
      { atSec: 9.2, text: "Asómate a la ventana" },
      { atSec: 12.8, text: "Verás al Niño en la cuna" },
      { atSec: 16.5, text: "Belén, campanas de Belén" },
      { atSec: 20.5, text: "Que los ángeles tocan" },
      { atSec: 24.2, text: "¿Qué nueva me traéis?" },
    ],
    score: [
      // 4-beat bell intro
      { midi: 72, bass: 48, beats: 1 },
      { midi: 67, bass: null, beats: 1 },
      { midi: 72, bass: 55, beats: 1 },
      { midi: 76, bass: null, beats: 1 },
      // Campana sobre campana melody (traditional, public domain) in C major
      { midi: 60, bass: 48, beats: 1 },
      { midi: 60, bass: null, beats: 0.5 },
      { midi: 60, bass: null, beats: 0.5 },
      { midi: 60, bass: 48, beats: 1 },
      { midi: 59, bass: 55, beats: 0.5 },
      { midi: 60, bass: null, beats: 0.5 },
      { midi: 62, bass: 55, beats: 2 },
      { midi: 55, bass: 55, beats: 2 },

      { midi: 62, bass: 55, beats: 1 },
      { midi: 62, bass: null, beats: 0.5 },
      { midi: 62, bass: null, beats: 0.5 },
      { midi: 62, bass: 55, beats: 1 },
      { midi: 60, bass: 48, beats: 0.5 },
      { midi: 62, bass: null, beats: 0.5 },
      { midi: 64, bass: 48, beats: 2 },
      { midi: 60, bass: 48, beats: 2 },

      { midi: 64, bass: 48, beats: 1 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 62, bass: 55, beats: 0.5 },
      { midi: 64, bass: null, beats: 0.5 },
      { midi: 65, bass: 53, beats: 2 },
      { midi: 62, bass: 50, beats: 2 },

      { midi: 62, bass: 55, beats: 1 },
      { midi: 65, bass: null, beats: 1 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 62, bass: 55, beats: 1 },
      { midi: 60, bass: 48, beats: 4 },

      // Chorus: Belén, campanas de Belén
      { midi: 64, bass: 48, beats: 1 },
      { midi: 67, bass: 48, beats: 2 },
      { midi: 67, bass: null, beats: 1 },
      { midi: 69, bass: 53, beats: 1 },
      { midi: 67, bass: 52, beats: 1 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 64, bass: 48, beats: 1 },
      { midi: 62, bass: 55, beats: 2 },
      { midi: 62, bass: null, beats: 1 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 65, bass: 53, beats: 1 },
      { midi: 64, bass: 52, beats: 1 },
      { midi: 62, bass: 55, beats: 1 },
      { midi: 60, bass: 48, beats: 4 },
    ],
  },
];

export function findKaraokeSongByDareText(
  dareText: string | null | undefined
): KaraokeSong | null {
  if (!dareText) return null;
  const normalized = dareText.toLowerCase();
  for (const song of KARAOKE_SONGS) {
    if (
      dareText === song.dareText ||
      normalized.includes(song.title.toLowerCase())
    ) {
      return song;
    }
  }
  if (normalized.includes("karaoke")) {
    return KARAOKE_SONGS[0];
  }
  return null;
}

export function extractDareDurationSeconds(
  dareText: string | null | undefined
): number | null {
  if (!dareText) return null;
  const match = dareText.match(/(\d+)\s*segundos?/i);
  if (!match) return null;
  const secs = Number.parseInt(match[1], 10);
  if (Number.isNaN(secs) || secs < 5 || secs > 120) return null;
  return secs;
}

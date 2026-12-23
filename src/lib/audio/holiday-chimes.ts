/**
 * Polyphonic Web Audio holiday music-box player & reveal chimes.
 * Plays classic public-domain Christmas carols with celesta + soft warm bass
 * using lookahead scheduling — zero external MP3 dependencies, works offline.
 */

export interface HolidayTrackInfo {
  id: string;
  title: string;
  subtitle: string;
  bpm: number;
}

interface ScheduledNote {
  /** MIDI note number (60 = C4), null for rest */
  melody: number | null;
  /** Optional harmony / bass MIDI note */
  bass?: number | null;
  /** Duration in beats */
  beats: number;
}

export const HOLIDAY_TRACKS: readonly HolidayTrackInfo[] = [
  {
    id: "silent-night",
    title: "Noche de Paz",
    subtitle: "Cajita musical en 3/4",
    bpm: 92,
  },
  {
    id: "jingle-bells",
    title: "Jingle Bells",
    subtitle: "Celesta festiva",
    bpm: 136,
  },
  {
    id: "merry-christmas",
    title: "We Wish You a Merry Christmas",
    subtitle: "Vals de Nochebuena",
    bpm: 126,
  },
];

// Public-domain melodies encoded cleanly as [melodyMidi, bassMidi, beats]
const TRACK_SCORES: Record<string, readonly ScheduledNote[]> = {
  // Silent Night (Franz Xaver Gruber, 1818 — Public Domain) in C major
  "silent-night": [
    { melody: 67, bass: 48, beats: 1.5 }, // G4
    { melody: 69, bass: null, beats: 0.5 }, // A4
    { melody: 67, bass: 55, beats: 1 }, // G4
    { melody: 64, bass: 48, beats: 3 }, // E4

    { melody: 67, bass: 48, beats: 1.5 }, // G4
    { melody: 69, bass: null, beats: 0.5 }, // A4
    { melody: 67, bass: 55, beats: 1 }, // G4
    { melody: 64, bass: 48, beats: 3 }, // E4

    { melody: 74, bass: 55, beats: 2 }, // D5
    { melody: 74, bass: null, beats: 1 }, // D5
    { melody: 71, bass: 55, beats: 3 }, // B4

    { melody: 72, bass: 48, beats: 2 }, // C5
    { melody: 72, bass: null, beats: 1 }, // C5
    { melody: 67, bass: 52, beats: 3 }, // G4

    { melody: 69, bass: 53, beats: 2 }, // A4
    { melody: 69, bass: null, beats: 1 }, // A4
    { melody: 72, bass: 53, beats: 1.5 }, // C5
    { melody: 71, bass: null, beats: 0.5 }, // B4
    { melody: 69, bass: 57, beats: 1 }, // A4

    { melody: 67, bass: 48, beats: 1.5 }, // G4
    { melody: 69, bass: null, beats: 0.5 }, // A4
    { melody: 67, bass: 55, beats: 1 }, // G4
    { melody: 64, bass: 48, beats: 3 }, // E4

    { melody: 74, bass: 55, beats: 2 }, // D5
    { melody: 74, bass: null, beats: 1 }, // D5
    { melody: 77, bass: 55, beats: 1.5 }, // F5
    { melody: 74, bass: null, beats: 0.5 }, // D5
    { melody: 71, bass: 59, beats: 1 }, // B4

    { melody: 72, bass: 48, beats: 3 }, // C5
    { melody: 76, bass: 52, beats: 3 }, // E5

    { melody: 72, bass: 48, beats: 1.5 }, // C5
    { melody: 67, bass: 55, beats: 0.5 }, // G4
    { melody: 64, bass: 52, beats: 1 }, // E4
    { melody: 67, bass: 55, beats: 1.5 }, // G4
    { melody: 65, bass: null, beats: 0.5 }, // F4
    { melody: 62, bass: 55, beats: 1 }, // D4
    { melody: 60, bass: 48, beats: 3 }, // C4
    { melody: null, bass: null, beats: 1.5 },
  ],

  // Jingle Bells Chorus (James Lord Pierpont, 1857 — Public Domain) in C major
  "jingle-bells": [
    { melody: 64, bass: 48, beats: 1 },
    { melody: 64, bass: null, beats: 1 },
    { melody: 64, bass: 55, beats: 2 },

    { melody: 64, bass: 48, beats: 1 },
    { melody: 64, bass: null, beats: 1 },
    { melody: 64, bass: 55, beats: 2 },

    { melody: 64, bass: 48, beats: 1 },
    { melody: 67, bass: null, beats: 1 },
    { melody: 60, bass: 52, beats: 1.5 },
    { melody: 62, bass: null, beats: 0.5 },
    { melody: 64, bass: 48, beats: 4 },

    { melody: 65, bass: 53, beats: 1 },
    { melody: 65, bass: null, beats: 1 },
    { melody: 65, bass: 53, beats: 1.5 },
    { melody: 65, bass: null, beats: 0.5 },

    { melody: 65, bass: 48, beats: 1 },
    { melody: 64, bass: null, beats: 1 },
    { melody: 64, bass: 52, beats: 1 },
    { melody: 64, bass: null, beats: 0.5 },
    { melody: 64, bass: null, beats: 0.5 },

    { melody: 64, bass: 50, beats: 1 },
    { melody: 62, bass: null, beats: 1 },
    { melody: 62, bass: 57, beats: 1 },
    { melody: 64, bass: null, beats: 1 },
    { melody: 62, bass: 55, beats: 2 },
    { melody: 67, bass: 55, beats: 2 },

    { melody: 64, bass: 48, beats: 1 },
    { melody: 64, bass: null, beats: 1 },
    { melody: 64, bass: 55, beats: 2 },

    { melody: 64, bass: 48, beats: 1 },
    { melody: 64, bass: null, beats: 1 },
    { melody: 64, bass: 55, beats: 2 },

    { melody: 64, bass: 48, beats: 1 },
    { melody: 67, bass: null, beats: 1 },
    { melody: 60, bass: 52, beats: 1.5 },
    { melody: 62, bass: null, beats: 0.5 },
    { melody: 64, bass: 48, beats: 4 },

    { melody: 65, bass: 53, beats: 1 },
    { melody: 65, bass: null, beats: 1 },
    { melody: 65, bass: 53, beats: 1.5 },
    { melody: 65, bass: null, beats: 0.5 },

    { melody: 65, bass: 48, beats: 1 },
    { melody: 64, bass: null, beats: 1 },
    { melody: 64, bass: 52, beats: 1 },
    { melody: 64, bass: null, beats: 0.5 },
    { melody: 64, bass: null, beats: 0.5 },

    { melody: 67, bass: 55, beats: 1 },
    { melody: 67, bass: null, beats: 1 },
    { melody: 65, bass: 55, beats: 1 },
    { melody: 62, bass: null, beats: 1 },
    { melody: 60, bass: 48, beats: 4 },
  ],

  // We Wish You a Merry Christmas (Traditional — Public Domain) in C major
  "merry-christmas": [
    { melody: 67, bass: null, beats: 1 },
    { melody: 72, bass: 48, beats: 1 },
    { melody: 72, bass: null, beats: 0.5 },
    { melody: 74, bass: null, beats: 0.5 },
    { melody: 72, bass: 55, beats: 0.5 },
    { melody: 71, bass: null, beats: 0.5 },

    { melody: 69, bass: 53, beats: 1 },
    { melody: 69, bass: null, beats: 1 },
    { melody: 69, bass: 53, beats: 1 },

    { melody: 74, bass: 50, beats: 1 },
    { melody: 74, bass: null, beats: 0.5 },
    { melody: 76, bass: null, beats: 0.5 },
    { melody: 74, bass: 57, beats: 0.5 },
    { melody: 72, bass: null, beats: 0.5 },

    { melody: 71, bass: 55, beats: 1 },
    { melody: 67, bass: null, beats: 1 },
    { melody: 67, bass: 55, beats: 1 },

    { melody: 76, bass: 52, beats: 1 },
    { melody: 76, bass: null, beats: 0.5 },
    { melody: 77, bass: null, beats: 0.5 },
    { melody: 76, bass: 59, beats: 0.5 },
    { melody: 74, bass: null, beats: 0.5 },

    { melody: 72, bass: 57, beats: 1 },
    { melody: 69, bass: null, beats: 1 },
    { melody: 67, bass: 53, beats: 0.5 },
    { melody: 67, bass: null, beats: 0.5 },

    { melody: 69, bass: 53, beats: 1 },
    { melody: 74, bass: 55, beats: 1 },
    { melody: 71, bass: 55, beats: 1 },
    { melody: 72, bass: 48, beats: 3 },
  ],
};

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

let sharedAudioContext: AudioContext | null = null;
let masterMusicGain: GainNode | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioContext) {
    sharedAudioContext = new AudioCtx();
    masterMusicGain = sharedAudioContext.createGain();
    masterMusicGain.gain.setValueAtTime(0.75, sharedAudioContext.currentTime);
    masterMusicGain.connect(sharedAudioContext.destination);
  }
  if (sharedAudioContext.state === "suspended") {
    void sharedAudioContext.resume();
  }
  return sharedAudioContext;
}

function scheduleCelestaVoice(
  ctx: AudioContext,
  destination: AudioNode,
  frequency: number,
  startTime: number,
  durationSec: number,
  volume: number,
  warmBass = false
) {
  const oscMain = ctx.createOscillator();
  const oscOver = ctx.createOscillator();
  const gain = ctx.createGain();
  const overGain = ctx.createGain();

  oscMain.type = warmBass ? "triangle" : "sine";
  oscMain.frequency.setValueAtTime(frequency, startTime);

  oscOver.type = warmBass ? "sine" : "triangle";
  oscOver.frequency.setValueAtTime(
    warmBass ? frequency * 0.5 : frequency * 2,
    startTime
  );
  overGain.gain.setValueAtTime(warmBass ? 0.25 : 0.14, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.018);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + Math.max(0.18, durationSec)
  );

  oscMain.connect(gain);
  oscOver.connect(overGain);
  overGain.connect(gain);
  gain.connect(destination);

  oscMain.start(startTime);
  oscOver.start(startTime);
  oscMain.stop(startTime + durationSec + 0.06);
  oscOver.stop(startTime + durationSec + 0.06);
}

// ===========================================
// Singleton Lookahead Holiday Music Box Loop
// ===========================================
class HolidayMusicBoxPlayer {
  private playing = false;
  private trackIndex = 0;
  private noteIndex = 0;
  private nextNoteTime = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private listeners = new Set<() => void>();

  getState() {
    return {
      playing: this.playing,
      trackIndex: this.trackIndex,
      track: HOLIDAY_TRACKS[this.trackIndex],
    };
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit() {
    for (const fn of this.listeners) fn();
  }

  start() {
    const ctx = getAudioContext();
    if (!ctx || !masterMusicGain) return;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    if (this.playing) return;

    this.playing = true;
    this.nextNoteTime = ctx.currentTime + 0.08;

    masterMusicGain.gain.cancelScheduledValues(ctx.currentTime);
    masterMusicGain.gain.setValueAtTime(0.001, ctx.currentTime);
    masterMusicGain.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 0.35);

    this.timerId = setInterval(() => this.scheduler(), 60);
    this.emit();
  }

  stop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    const wasPlaying = this.playing;
    this.playing = false;
    const ctx = sharedAudioContext;
    if (ctx && masterMusicGain) {
      const now = ctx.currentTime;
      masterMusicGain.gain.cancelScheduledValues(now);
      masterMusicGain.gain.setValueAtTime(
        Math.max(0.0001, masterMusicGain.gain.value),
        now
      );
      masterMusicGain.gain.linearRampToValueAtTime(0.0001, now + 0.08);
      masterMusicGain.gain.setValueAtTime(0, now + 0.09);
    }
    if (wasPlaying) {
      this.emit();
    }
  }

  toggle() {
    if (this.playing) this.stop();
    else this.start();
  }

  selectTrack(nextIndex: number) {
    const wrapped =
      ((nextIndex % HOLIDAY_TRACKS.length) + HOLIDAY_TRACKS.length) %
      HOLIDAY_TRACKS.length;
    this.trackIndex = wrapped;
    this.noteIndex = 0;
    const ctx = sharedAudioContext;
    if (ctx && this.playing) {
      this.nextNoteTime = ctx.currentTime + 0.1;
    }
    this.emit();
  }

  nextTrack() {
    this.selectTrack(this.trackIndex + 1);
  }

  duckBriefly(durationSec = 1.6) {
    const ctx = sharedAudioContext;
    if (!ctx || !masterMusicGain || !this.playing) return;
    const now = ctx.currentTime;
    masterMusicGain.gain.cancelScheduledValues(now);
    masterMusicGain.gain.linearRampToValueAtTime(0.18, now + 0.08);
    masterMusicGain.gain.setValueAtTime(0.18, now + durationSec * 0.75);
    masterMusicGain.gain.linearRampToValueAtTime(0.75, now + durationSec);
  }

  private scheduler() {
    const ctx = sharedAudioContext;
    if (!ctx || !masterMusicGain || !this.playing) return;

    const track = HOLIDAY_TRACKS[this.trackIndex];
    const score = TRACK_SCORES[track.id];
    const secondsPerBeat = 60 / track.bpm;
    const lookaheadSec = 0.22;

    while (this.nextNoteTime < ctx.currentTime + lookaheadSec) {
      const event = score[this.noteIndex];
      const durSec = event.beats * secondsPerBeat;

      if (event.melody !== null) {
        scheduleCelestaVoice(
          ctx,
          masterMusicGain,
          midiToFreq(event.melody),
          this.nextNoteTime,
          Math.min(1.6, durSec * 1.15),
          0.068,
          false
        );
      }

      if (typeof event.bass === "number") {
        scheduleCelestaVoice(
          ctx,
          masterMusicGain,
          midiToFreq(event.bass),
          this.nextNoteTime,
          Math.min(2.0, durSec * 1.35),
          0.042,
          true
        );
      }

      this.nextNoteTime += durSec;
      this.noteIndex = (this.noteIndex + 1) % score.length;
    }
  }
}

export const holidayMusicBox = new HolidayMusicBoxPlayer();

/** Gentle bell chime when tapping a hanging ornament */
export function playOrnamentChime(pitchIndex = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const bellNotes = [1046.5, 1174.66, 1318.51, 1567.98]; // C6, D6, E6, G6
  const freq = bellNotes[pitchIndex % bellNotes.length];
  scheduleCelestaVoice(ctx, ctx.destination, freq, ctx.currentTime, 0.9, 0.06);
}

/** Gentle rising tick during the 2-second synchronized countdown */
export function playCountdownTick(step: number) {
  const ctx = getAudioContext();
  if (!ctx) return;
  holidayMusicBox.duckBriefly(1.1);
  const freq = step <= 1 ? 880 : 659.25;
  scheduleCelestaVoice(ctx, ctx.destination, freq, ctx.currentTime, 0.38, 0.085);
}

/** Warm festive major-9th celesta arpeggio when the envelope opens */
export function playRevealFanfare() {
  const ctx = getAudioContext();
  if (!ctx) return;
  holidayMusicBox.duckBriefly(1.9);
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
  notes.forEach((freq, idx) => {
    scheduleCelestaVoice(
      ctx,
      ctx.destination,
      freq,
      ctx.currentTime + idx * 0.065,
      1.35,
      0.08
    );
  });
}

/** Celebratory closing chord when entering the Summary wall */
export function playSummaryChord() {
  const ctx = getAudioContext();
  if (!ctx) return;
  holidayMusicBox.duckBriefly(2.0);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    scheduleCelestaVoice(
      ctx,
      ctx.destination,
      freq,
      ctx.currentTime + idx * 0.09,
      1.6,
      0.075
    );
  });
}

/** Light crisp flourish when shuffling a dare live */
export function playDareShuffleChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [659.25, 783.99, 987.77];
  notes.forEach((freq, idx) => {
    scheduleCelestaVoice(
      ctx,
      ctx.destination,
      freq,
      ctx.currentTime + idx * 0.045,
      0.32,
      0.06
    );
  });
}

/** Soft sparkling shimmer when shaking a snowy pine tree */
export function playSnowShakeChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [1318.51, 1567.98, 1760, 2093];
  notes.forEach((freq, idx) => {
    scheduleCelestaVoice(
      ctx,
      ctx.destination,
      freq,
      ctx.currentTime + idx * 0.04,
      0.45,
      0.04
    );
  });
}

/** Bright magical twinkle note when tapping a star in the sky */
export function playStarTwinkleChime(index = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const scale = [1046.5, 1174.66, 1318.51, 1567.98, 1760, 2093];
  const base = scale[index % scale.length];
  scheduleCelestaVoice(ctx, ctx.destination, base, ctx.currentTime, 0.65, 0.055);
  scheduleCelestaVoice(
    ctx,
    ctx.destination,
    base * 1.25,
    ctx.currentTime + 0.05,
    0.55,
    0.04
  );
}

/** Playful double jingle bell ring */
export function playJingleBellRing() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const times = [0, 0.11, 0.22];
  times.forEach((offset, i) => {
    scheduleCelestaVoice(
      ctx,
      ctx.destination,
      i === 1 ? 1975.53 : 1760,
      ctx.currentTime + offset,
      0.32,
      0.055
    );
  });
}

/** Cheerful pop arpeggio when tapping a gift box */
export function playGiftPopChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [587.33, 880, 1174.66];
  notes.forEach((freq, idx) => {
    scheduleCelestaVoice(
      ctx,
      ctx.destination,
      freq,
      ctx.currentTime + idx * 0.05,
      0.42,
      0.06
    );
  });
}

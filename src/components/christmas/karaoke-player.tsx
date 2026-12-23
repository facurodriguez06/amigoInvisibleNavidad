"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { holidayMusicBox } from "@/lib/audio/holiday-chimes";
import type { KaraokeSong } from "@/lib/domain/karaoke";
import { ChristmasStar, UiIcon } from "./ornaments";

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

function scheduleKaraokeNote(
  ctx: AudioContext,
  destination: AudioNode,
  freq: number,
  startTime: number,
  durationSec: number,
  volume: number,
  isBass = false
) {
  const osc = ctx.createOscillator();
  const over = ctx.createOscillator();
  const gain = ctx.createGain();
  const overGain = ctx.createGain();

  osc.type = isBass ? "triangle" : "sine";
  osc.frequency.setValueAtTime(freq, startTime);

  over.type = "triangle";
  over.frequency.setValueAtTime(isBass ? freq * 0.5 : freq * 2, startTime);
  overGain.gain.setValueAtTime(isBass ? 0.22 : 0.16, startTime);

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    startTime + Math.max(0.16, durationSec)
  );

  osc.connect(gain);
  over.connect(overGain);
  overGain.connect(gain);
  gain.connect(destination);

  osc.start(startTime);
  over.start(startTime);
  osc.stop(startTime + durationSec + 0.05);
  over.stop(startTime + durationSec + 0.05);
}

export function KaraokeDarePlayer({ song }: { song: KaraokeSong }) {
  const [playing, setPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [finished, setFinished] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const schedulerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const tickRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const noteIdxRef = useRef(0);
  const nextNoteTimeRef = useRef(0);
  const startedAtPerfRef = useRef(0);
  const offsetSecRef = useRef(0);

  const stopAudio = useCallback(() => {
    if (schedulerRef.current) {
      clearInterval(schedulerRef.current);
      schedulerRef.current = null;
    }
    if (tickRef.current) {
      clearInterval(tickRef.current);
      tickRef.current = null;
    }
    if (audioCtxRef.current && masterGainRef.current) {
      const now = audioCtxRef.current.currentTime;
      masterGainRef.current.gain.cancelScheduledValues(now);
      masterGainRef.current.gain.linearRampToValueAtTime(0.0001, now + 0.15);
    }
    setPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
    };
  }, [stopAudio]);

  const startPlayback = useCallback(
    (fromBeginning: boolean) => {
      // Pause ambient background carol so karaoke melody is crystal clear
      holidayMusicBox.stop();

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
        masterGainRef.current = audioCtxRef.current.createGain();
        masterGainRef.current.gain.setValueAtTime(
          0.75,
          audioCtxRef.current.currentTime
        );
        masterGainRef.current.connect(audioCtxRef.current.destination);
      }

      const ctx = audioCtxRef.current;
      const master = masterGainRef.current;
      if (!master) return;

      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      stopAudio();

      if (fromBeginning || finished) {
        offsetSecRef.current = 0;
        noteIdxRef.current = 0;
        setElapsedSec(0);
        setFinished(false);
      }

      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(0.001, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0.75, ctx.currentTime + 0.15);

      const secPerBeat = 60 / song.bpm;
      nextNoteTimeRef.current = ctx.currentTime + 0.08;
      startedAtPerfRef.current = performance.now();

      schedulerRef.current = setInterval(() => {
        if (!audioCtxRef.current || !masterGainRef.current) return;
        const ahead = audioCtxRef.current.currentTime + 0.25;
        while (nextNoteTimeRef.current < ahead) {
          const note = song.score[noteIdxRef.current % song.score.length];
          const dur = note.beats * secPerBeat;

          if (note.midi !== null) {
            scheduleKaraokeNote(
              audioCtxRef.current,
              masterGainRef.current,
              midiToFreq(note.midi),
              nextNoteTimeRef.current,
              dur * 0.92,
              0.24,
              false
            );
          }
          if (note.bass) {
            scheduleKaraokeNote(
              audioCtxRef.current,
              masterGainRef.current,
              midiToFreq(note.bass),
              nextNoteTimeRef.current,
              dur * 1.1,
              0.12,
              true
            );
          }

          nextNoteTimeRef.current += dur;
          noteIdxRef.current = (noteIdxRef.current + 1) % song.score.length;
        }
      }, 60);

      tickRef.current = setInterval(() => {
        const nowElapsed =
          offsetSecRef.current +
          (performance.now() - startedAtPerfRef.current) / 1000;
        if (nowElapsed >= song.durationSec) {
          setElapsedSec(song.durationSec);
          setFinished(true);
          offsetSecRef.current = 0;
          stopAudio();
        } else {
          setElapsedSec(nowElapsed);
        }
      }, 100);

      setPlaying(true);
    },
    [finished, song, stopAudio]
  );

  function handleToggle() {
    if (playing) {
      offsetSecRef.current = elapsedSec;
      stopAudio();
    } else {
      startPlayback(finished);
    }
  }

  function handleRestart() {
    startPlayback(true);
  }

  // Find active lyric line index
  let activeLineIdx = 0;
  for (let i = 0; i < song.lyrics.length; i++) {
    if (elapsedSec >= song.lyrics[i].atSec) {
      activeLineIdx = i;
    }
  }

  const remainingSec = Math.max(0, Math.ceil(song.durationSec - elapsedSec));
  const progressPct = Math.min(100, (elapsedSec / song.durationSec) * 100);

  return (
    <div className="mt-4 rounded-2xl border-2 border-gold-500/80 bg-pine-900 p-4 text-left text-cream-50 shadow-inner sm:p-5">
      {/* Header Row: Song Title + Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-crimson-600 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-cream-50 uppercase">
              <ChristmasStar className="h-2.5 w-2.5 text-gold-300" />
              <span>Karaoke en vivo</span>
            </span>
            <span className="text-[11px] font-bold tracking-wider text-gold-300 uppercase">
              {finished
                ? "¡30 seg completados!"
                : `${remainingSec}s restantes`}
            </span>
          </div>
          <p className="mt-1 font-display text-lg font-bold text-cream-50 sm:text-xl">
            {song.title}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleToggle}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-extrabold tracking-wider uppercase transition-colors ${
              playing
                ? "border-gold-300 bg-gold-500 text-pine-950 hover:bg-gold-300"
                : "border-crimson-700 bg-crimson-600 text-cream-50 hover:bg-crimson-500"
            }`}
          >
            <UiIcon name={playing ? "pause" : "play"} className="h-3.5 w-3.5" />
            <span>
              {playing
                ? "Pausar"
                : finished
                  ? "Cantar otra vez"
                  : elapsedSec > 0
                    ? "Continuar"
                    : "Iniciar karaoke"}
            </span>
          </button>

          {(playing || elapsedSec > 0) && (
            <button
              type="button"
              onClick={handleRestart}
              title="Reiniciar karaoke desde 0"
              className="inline-flex cursor-pointer items-center justify-center rounded-full border border-gold-500/60 bg-pine-950 p-2 text-gold-300 transition-colors hover:bg-pine-800"
            >
              <UiIcon name="refresh" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* 30s Progress Bar */}
      <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full border border-gold-500/40 bg-pine-950">
        <div
          className={`h-full rounded-full transition-all duration-100 ${
            finished ? "bg-gold-500" : "bg-crimson-600"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Synchronized Lyrics Display */}
      <div className="mt-4 rounded-xl border border-dashed border-gold-500/60 bg-pine-950 px-4 py-4 text-center sm:px-6 sm:py-5">
        {activeLineIdx > 0 && (
          <p className="text-xs font-medium text-cream-200/45 sm:text-sm">
            {song.lyrics[activeLineIdx - 1].text}
          </p>
        )}

        <p className="mt-1 font-display text-xl leading-snug font-extrabold text-gold-300 sm:text-2xl">
          {song.lyrics[activeLineIdx]?.text}
        </p>

        {activeLineIdx + 1 < song.lyrics.length && (
          <p className="mt-2 text-xs font-semibold text-cream-100/70 sm:text-sm">
            Siguiente: {song.lyrics[activeLineIdx + 1].text}
          </p>
        )}
      </div>
    </div>
  );
}

/** Simple optional countdown timer for non-karaoke timed dares (e.g. 10s, 15s, 20s) */
export function TimedDareStopwatch({
  seconds,
  syncedStartedAt = null,
  tvMode = false,
  onRemoteStart,
  onRemoteStop,
  busy = false,
}: {
  seconds: number;
  syncedStartedAt?: string | null;
  tvMode?: boolean;
  onRemoteStart?: () => void;
  onRemoteStop?: () => void;
  busy?: boolean;
}) {
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(seconds);
  const [syncedRemaining, setSyncedRemaining] = useState<number | null>(null);

  const isSynced = Boolean(syncedStartedAt);
  const hasRemoteControls = Boolean(onRemoteStart && onRemoteStop);

  // Local manual timer (when guest clicks "Iniciar reloj" on their own screen)
  useEffect(() => {
    if (isSynced || !running || hasRemoteControls) return;
    const id = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [isSynced, running, hasRemoteControls]);

  // Remote synchronized timer driven by host's dareStartedAt timestamp
  useEffect(() => {
    if (!syncedStartedAt) return;
    const startMs = new Date(syncedStartedAt).getTime();
    if (Number.isNaN(startMs)) return;

    const tick = () => {
      const elapsedSec = (Date.now() - startMs) / 1000;
      const left = Math.max(0, Math.ceil(seconds - elapsedSec));
      setSyncedRemaining(left);
    };

    const immediate = setTimeout(tick, 0);
    const id = setInterval(tick, 200);
    return () => {
      clearTimeout(immediate);
      clearInterval(id);
    };
  }, [syncedStartedAt, seconds]);

  const effectiveRemaining = isSynced
    ? (syncedRemaining ?? seconds)
    : remaining;
  const effectiveRunning = isSynced ? effectiveRemaining > 0 : running;
  const done = effectiveRemaining === 0;

  return (
    <div
      className={`mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gold-500/50 bg-pine-900 text-cream-50 ${
        tvMode ? "px-5 py-3.5" : "px-4 py-3"
      }`}
    >
      <div className="flex items-center gap-3">
        <span
          className={`flex items-center justify-center rounded-full font-display font-extrabold tabular-nums ${
            tvMode ? "h-12 w-12 text-lg" : "h-9 w-9 text-sm"
          } ${
            done
              ? "bg-gold-500 text-pine-950"
              : effectiveRunning
                ? "bg-crimson-600 text-cream-50"
                : "border border-gold-500/60 bg-pine-950 text-gold-300"
          }`}
        >
          {effectiveRemaining}s
        </span>
        <span
          className={`font-bold tracking-wider text-cream-100 uppercase ${
            tvMode ? "text-sm sm:text-base" : "text-xs"
          }`}
        >
          {done
            ? "¡Tiempo cumplido!"
            : effectiveRunning
              ? isSynced
                ? "Cronómetro en vivo..."
                : "Cronómetro en marcha..."
              : `Reto cronometrado · ${seconds} segundos`}
        </span>
      </div>

      {!tvMode && hasRemoteControls && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              if (isSynced && !done) {
                onRemoteStop?.();
              } else {
                onRemoteStart?.();
              }
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500 bg-pine-950 px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-800 disabled:opacity-50"
          >
            <UiIcon
              name={isSynced && !done ? "pause" : "play"}
              className="h-3 w-3"
            />
            <span>
              {isSynced && !done
                ? "Detener"
                : done
                  ? "Reiniciar"
                  : "Iniciar reloj"}
            </span>
          </button>
        </div>
      )}

      {!tvMode && !hasRemoteControls && !isSynced && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (done) {
                setRemaining(seconds);
                setRunning(true);
              } else {
                setRunning((v) => !v);
              }
            }}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500 bg-pine-950 px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-800"
          >
            <UiIcon name={running ? "pause" : "play"} className="h-3 w-3" />
            <span>{running ? "Pausar" : done ? "Reiniciar" : "Iniciar reloj"}</span>
          </button>
        </div>
      )}
    </div>
  );
}

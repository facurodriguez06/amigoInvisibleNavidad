"use client";

import React, { useSyncExternalStore } from "react";
import { HOLIDAY_TRACKS, holidayMusicBox } from "@/lib/audio/holiday-chimes";
import { UiIcon } from "./ornaments";

const SERVER_SNAPSHOT = {
  playing: false,
  trackIndex: 0,
  track: HOLIDAY_TRACKS[0],
};

let lastClientSnapshot = SERVER_SNAPSHOT;

function getClientSnapshot() {
  const next = holidayMusicBox.getState();
  if (
    next.playing === lastClientSnapshot.playing &&
    next.trackIndex === lastClientSnapshot.trackIndex
  ) {
    return lastClientSnapshot;
  }
  lastClientSnapshot = next;
  return lastClientSnapshot;
}

/**
 * Friendly rounded pill Holiday Music Box bar.
 * Plays polyphonic classic carols synthesized via Web Audio API — zero external audio files.
 */
export function HolidayMusicPlayer({
  compact = false,
}: {
  compact?: boolean;
}) {
  const state = useSyncExternalStore(
    (cb) => holidayMusicBox.subscribe(cb),
    getClientSnapshot,
    () => SERVER_SNAPSHOT
  );

  return (
    <div
      className={`inline-flex items-center rounded-full border border-gold-500/80 bg-pine-950 text-cream-50 shadow-md ${
        compact ? "gap-2.5 py-1.5 pr-2 pl-2" : "gap-3.5 py-2 pr-2.5 pl-2.5"
      }`}
    >
      <button
        type="button"
        onClick={() => holidayMusicBox.toggle()}
        aria-label={
          state.playing
            ? "Pausar música navideña"
            : "Reproducir música navideña"
        }
        title={
          state.playing
            ? "Pausar villancico"
            : "Reproducir villancico navideño"
        }
        className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all active:scale-95 ${
          compact ? "h-7 w-7" : "h-9 w-9"
        } ${
          state.playing
            ? "border-gold-300 bg-crimson-600 text-cream-50 hover:bg-crimson-500"
            : "border-gold-500 bg-pine-800 text-gold-300 hover:bg-pine-700"
        }`}
      >
        <UiIcon
          name={state.playing ? "pause" : "play"}
          className={compact ? "h-3.5 w-3.5" : "h-4 w-4"}
        />
      </button>

      {/* Flat Gold Animated Equalizer Bars */}
      <div aria-hidden="true" className="flex h-4 items-end gap-[3px]">
        {[0, 180, 340, 120].map((delay, idx) => (
          <span
            key={idx}
            style={{ animationDelay: `${delay}ms` }}
            className={`w-[3px] rounded-full bg-gold-500 transition-all ${
              state.playing ? "animate-eq-bar h-full" : "h-1.5 opacity-50"
            }`}
          />
        ))}
      </div>

      <div className="min-w-0 pr-1 text-left">
        <p className="truncate text-xs font-semibold tracking-wide text-gold-300">
          {state.playing ? state.track.title : "Música navideña"}
        </p>
        {!compact && (
          <p className="truncate text-[11px] text-cream-200/80">
            {state.playing
              ? state.track.subtitle
              : "Toca Play para escuchar villancicos"}
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => holidayMusicBox.nextTrack()}
        title="Cambiar villancico"
        aria-label="Siguiente canción navideña"
        className={`flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-gold-500/45 bg-pine-900 text-cream-100 transition-colors hover:border-gold-300 hover:bg-pine-800 hover:text-gold-300 ${
          compact ? "h-7 w-7" : "h-8 w-8"
        }`}
      >
        <UiIcon name="skip" className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

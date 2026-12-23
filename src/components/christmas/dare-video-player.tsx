"use client";

import React, { useEffect } from "react";
import { holidayMusicBox } from "@/lib/audio/holiday-chimes";
import type { DareVideoChallenge } from "@/lib/domain/dare-media";
import { TimedDareStopwatch } from "./karaoke-player";
import { ChristmasStar, UiIcon } from "./ornaments";

export function DareVideoPlayer({
  challenge,
  compact = false,
  tvMode = false,
  dareStartedAt = null,
  tvAudioUnlocked = false,
  isOrganizer = false,
  busy = false,
  onStartTvMedia,
  onStopTvMedia,
}: {
  challenge: DareVideoChallenge;
  compact?: boolean;
  tvMode?: boolean;
  dareStartedAt?: string | null;
  tvAudioUnlocked?: boolean;
  isOrganizer?: boolean;
  busy?: boolean;
  onStartTvMedia?: () => void;
  onStopTvMedia?: () => void;
}) {
  // Pause ambient holiday music box while a video/karaoke challenge is on screen
  useEffect(() => {
    holidayMusicBox.stop();
  }, [challenge.id]);

  const shouldAutoplay = tvMode && Boolean(dareStartedAt);
  const autoplayParam = shouldAutoplay ? "&autoplay=1&mute=0" : "";
  const embedUrl = `https://www.youtube-nocookie.com/embed/${challenge.youtubeId}?start=${challenge.startSec}&rel=0&modestbranding=1&playsinline=1${autoplayParam}`;
  const watchUrl = `https://www.youtube.com/watch?v=${challenge.youtubeId}&t=${challenge.startSec}s`;
  const iframeKey = `${challenge.id}-${shouldAutoplay ? dareStartedAt : "idle"}`;

  const kindBadgeLabel =
    challenge.kind === "KARAOKE_VIDEO"
      ? "Karaoke con letra"
      : challenge.kind === "RAP_BEAT"
        ? "Base de Freestyle · Beat"
        : "Video de referencia";

  return (
    <div
      className={`rounded-2xl border-2 border-gold-500/80 bg-pine-900 text-left text-cream-50 shadow-inner ${
        compact ? "mt-0 p-3.5" : "mt-4 p-3.5 sm:p-4"
      }`}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-crimson-600 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-cream-50 uppercase">
              <ChristmasStar className="h-2.5 w-2.5 text-gold-300" />
              <span>{kindBadgeLabel}</span>
            </span>
            <span className="text-[11px] font-bold tracking-wider text-gold-300 uppercase">
              {challenge.durationSec} segundos
            </span>
          </div>
          <p
            className={`mt-1 font-display font-bold text-cream-50 ${
              compact ? "text-lg xl:text-2xl" : "text-base sm:text-lg"
            }`}
          >
            {challenge.title}
          </p>
        </div>

        <a
          href={watchUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold-500/70 bg-pine-950 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-800"
        >
          <UiIcon name="play" className="h-3 w-3" />
          <span>Abrir en YouTube</span>
        </a>
      </div>

      {challenge.tip && !compact && (
        <p className="mt-2 text-xs text-cream-200/85">{challenge.tip}</p>
      )}

      {/* Host remote playback control synced live to TV */}
      {isOrganizer && !tvMode && onStartTvMedia && onStopTvMedia && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {dareStartedAt ? (
            <>
              <button
                type="button"
                disabled={busy}
                onClick={onStartTvMedia}
                className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-300 bg-gold-500 px-4 py-2 text-xs font-extrabold tracking-wider text-pine-950 uppercase hover:bg-gold-300 disabled:opacity-50"
              >
                <UiIcon name="refresh" className="h-3.5 w-3.5" />
                <span>Reiniciar desde 0:00</span>
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={onStopTvMedia}
                className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-500 bg-pine-950 px-4 py-2 text-xs font-extrabold tracking-wider text-gold-300 uppercase hover:bg-pine-800 disabled:opacity-50"
              >
                <UiIcon name="pause" className="h-3.5 w-3.5" />
                <span>Detener en TV</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={onStartTvMedia}
              className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-300 bg-gold-500 px-5 py-2.5 text-xs font-extrabold tracking-wider text-pine-950 uppercase hover:bg-gold-300 disabled:opacity-50"
            >
              <UiIcon name="play" className="h-3.5 w-3.5" />
              <span>Reproducir video y reloj en TV</span>
            </button>
          )}
          <span className="text-[11px] font-medium text-gold-300/90">
            {dareStartedAt
              ? "Reproduciendo en la TV con audio"
              : "Dispara el video desde 0:00 y el cronómetro en la TV"}
          </span>
        </div>
      )}

      {/* Embedded YouTube Player */}
      <div
        className={`overflow-hidden rounded-xl border border-gold-500/50 bg-pine-950 ${
          compact ? "mt-2.5" : "mt-3"
        }`}
      >
        <div
          className={`relative aspect-video w-full ${
            compact ? "max-h-[56vh]" : ""
          }`}
        >
          <iframe
            key={iframeKey}
            src={embedUrl}
            title={challenge.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>

      {/* Built-in countdown stopwatch synced with host trigger */}
      <TimedDareStopwatch
        key={`${challenge.id}-${challenge.durationSec}-${dareStartedAt ?? "idle"}`}
        seconds={challenge.durationSec}
        syncedStartedAt={dareStartedAt}
        tvMode={tvMode}
      />
    </div>
  );
}

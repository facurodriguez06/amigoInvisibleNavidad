"use client";

import React, { useEffect } from "react";
import { holidayMusicBox } from "@/lib/audio/holiday-chimes";
import type { DareVideoChallenge } from "@/lib/domain/dare-media";
import { TimedDareStopwatch } from "./karaoke-player";
import { ChristmasStar, UiIcon } from "./ornaments";

export function DareVideoPlayer({
  challenge,
}: {
  challenge: DareVideoChallenge;
}) {
  // Pause ambient holiday music box while a video/karaoke challenge is on screen
  useEffect(() => {
    holidayMusicBox.stop();
  }, [challenge.id]);

  const embedUrl = `https://www.youtube-nocookie.com/embed/${challenge.youtubeId}?start=${challenge.startSec}&rel=0&modestbranding=1`;
  const watchUrl = `https://www.youtube.com/watch?v=${challenge.youtubeId}&t=${challenge.startSec}s`;

  const kindBadgeLabel =
    challenge.kind === "KARAOKE_VIDEO"
      ? "Karaoke con letra"
      : challenge.kind === "RAP_BEAT"
        ? "Base de Freestyle · Beat"
        : "Video de referencia";

  return (
    <div className="mt-4 rounded-2xl border-2 border-gold-500/80 bg-pine-900 p-3.5 text-left text-cream-50 shadow-inner sm:p-4">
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
          <p className="mt-1 font-display text-base font-bold text-cream-50 sm:text-lg">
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

      {challenge.tip && (
        <p className="mt-2 text-xs text-cream-200/85">{challenge.tip}</p>
      )}

      {/* Embedded YouTube Player */}
      <div className="mt-3 overflow-hidden rounded-xl border border-gold-500/50 bg-pine-950">
        <div className="relative aspect-video w-full">
          <iframe
            src={embedUrl}
            title={challenge.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        </div>
      </div>

      {/* Built-in countdown stopwatch to time the exact 20s or 30s */}
      <TimedDareStopwatch
        key={`${challenge.id}-${challenge.durationSec}`}
        seconds={challenge.durationSec}
      />
    </div>
  );
}

"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { holidayMusicBox } from "@/lib/audio/holiday-chimes";
import type { DareVideoChallenge } from "@/lib/domain/dare-media";
import type { DareMediaState } from "@/lib/domain/types";
import { TimedDareStopwatch } from "./karaoke-player";
import { ChristmasStar, UiIcon } from "./ornaments";

const MAX_SEEK_SECONDS = 240;

function formatClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function DareVideoPlayer({
  challenge,
  compact = false,
  tvMode = false,
  dareStartedAt = null,
  mediaState = null,
  isOrganizer = false,
  busy = false,
  onSyncMedia,
}: {
  challenge: DareVideoChallenge;
  compact?: boolean;
  tvMode?: boolean;
  dareStartedAt?: string | null;
  mediaState?: DareMediaState | null;
  isOrganizer?: boolean;
  busy?: boolean;
  onSyncMedia?: (next: {
    playing: boolean;
    positionSec: number;
    captions: boolean;
  }) => void;
}) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const lastAppliedKeyRef = useRef<string>("");
  const [sliderDraft, setSliderDraft] = useState<number | null>(null);
  const [clockTick, setClockTick] = useState<{
    anchor: string | null;
    elapsed: number;
  }>({ anchor: null, elapsed: 0 });

  // Pause ambient holiday music box while a video/karaoke challenge is on screen
  useEffect(() => {
    holidayMusicBox.stop();
  }, [challenge.id]);

  const isPlaying = mediaState ? mediaState.playing : Boolean(dareStartedAt);
  const captionsOn = Boolean(mediaState?.captions);
  const basePosSec = mediaState ? mediaState.positionSec : challenge.startSec;
  const anchorKey = mediaState?.updatedAt ?? dareStartedAt ?? null;

  // Tick local estimated playback position without synchronous setState in effect
  useEffect(() => {
    if (!isPlaying || !anchorKey) return;
    const anchorMs = new Date(anchorKey).getTime();
    const interval = setInterval(() => {
      const elapsed = Math.max(0, (Date.now() - anchorMs) / 1000);
      setClockTick({ anchor: anchorKey, elapsed });
    }, 500);
    return () => clearInterval(interval);
  }, [isPlaying, anchorKey]);

  const estimatedElapsed =
    isPlaying && anchorKey && clockTick.anchor === anchorKey
      ? clockTick.elapsed
      : 0;
  const currentPosSec = Math.min(
    MAX_SEEK_SECONDS,
    Math.max(0, basePosSec + estimatedElapsed)
  );
  const displayPosSec = sliderDraft ?? currentPosSec;

  const sendYtCommand = useCallback(
    (func: string, args: unknown[] = []) => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args }),
        "*"
      );
    },
    []
  );

  const applyRemoteStateToIframe = useCallback(
    (state: { playing: boolean; positionSec: number }) => {
      sendYtCommand("seekTo", [Math.max(0, Math.round(state.positionSec)), true]);
      sendYtCommand(state.playing ? "playVideo" : "pauseVideo");
    },
    [sendYtCommand]
  );

  // Sync TV (and organizer preview) iframe via postMessage without reloading on play/pause/seek
  useEffect(() => {
    if (!mediaState || (!tvMode && !isOrganizer)) return;
    const key = `${mediaState.updatedAt}-${mediaState.playing}-${mediaState.positionSec}`;
    if (lastAppliedKeyRef.current === key) return;
    lastAppliedKeyRef.current = key;
    applyRemoteStateToIframe(mediaState);
  }, [mediaState, tvMode, isOrganizer, applyRemoteStateToIframe]);

  const handleIframeLoad = useCallback(() => {
    if (!mediaState || (!tvMode && !isOrganizer)) return;
    // Give YouTube IFrame API a moment to attach its message listener after load
    setTimeout(() => {
      applyRemoteStateToIframe(mediaState);
    }, 250);
  }, [mediaState, tvMode, isOrganizer, applyRemoteStateToIframe]);

  function emitSync(next: {
    playing: boolean;
    positionSec: number;
    captions: boolean;
  }) {
    const clamped = {
      playing: next.playing,
      positionSec: Math.min(
        MAX_SEEK_SECONDS,
        Math.max(0, Math.round(next.positionSec))
      ),
      captions: next.captions,
    };
    if (next.captions === captionsOn) {
      applyRemoteStateToIframe(clamped);
    }
    onSyncMedia?.(clamped);
  }

  const initialStartSec = Math.floor(
    mediaState ? mediaState.positionSec : challenge.startSec
  );
  const autoplayFlag = tvMode && isPlaying ? 1 : 0;
  const captionsFlag = captionsOn ? 1 : 0;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${challenge.youtubeId}?enablejsapi=1&cc_load_policy=${captionsFlag}&cc_lang_pref=es&rel=0&modestbranding=1&playsinline=1&autoplay=${autoplayFlag}&mute=0&start=${initialStartSec}`;
  const watchUrl = `https://www.youtube.com/watch?v=${challenge.youtubeId}&t=${challenge.startSec}s`;
  // Only remount iframe when challenge or subtitle setting changes; play/pause/seek use postMessage
  const iframeKey = `${challenge.id}-${captionsOn ? "cc1" : "cc0"}`;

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

      {/* Host Remote Control Bar synced live to TV */}
      {isOrganizer && !tvMode && onSyncMedia && (
        <div className="mt-3 rounded-xl border border-gold-500/60 bg-pine-950 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] font-extrabold tracking-[0.16em] text-gold-300 uppercase">
              Control remoto de TV
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-cream-100">
              <span
                className={`h-2 w-2 rounded-full ${
                  isPlaying ? "bg-gold-500" : "bg-cream-200/40"
                }`}
              />
              <span>
                {isPlaying ? "En reproducción" : "En pausa"} ·{" "}
                {formatClock(displayPosSec)}
              </span>
            </span>
          </div>

          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={busy}
              onClick={() =>
                emitSync({
                  playing: !isPlaying,
                  positionSec: currentPosSec,
                  captions: captionsOn,
                })
              }
              className="btn-letterpress inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-300 bg-gold-500 px-4 py-2 text-xs font-extrabold tracking-wider text-pine-950 uppercase hover:bg-gold-300 disabled:opacity-50"
            >
              <UiIcon
                name={isPlaying ? "pause" : "play"}
                className="h-3.5 w-3.5"
              />
              <span>{isPlaying ? "Pausar" : "Play"}</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                emitSync({
                  playing: isPlaying,
                  positionSec: Math.max(0, currentPosSec - 10),
                  captions: captionsOn,
                })
              }
              className="inline-flex cursor-pointer items-center rounded-full border border-gold-500/70 bg-pine-900 px-3 py-2 text-xs font-bold text-cream-50 hover:bg-pine-800 disabled:opacity-50"
            >
              -10s
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                emitSync({
                  playing: isPlaying,
                  positionSec: Math.min(MAX_SEEK_SECONDS, currentPosSec + 10),
                  captions: captionsOn,
                })
              }
              className="inline-flex cursor-pointer items-center rounded-full border border-gold-500/70 bg-pine-900 px-3 py-2 text-xs font-bold text-cream-50 hover:bg-pine-800 disabled:opacity-50"
            >
              +10s
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                emitSync({
                  playing: true,
                  positionSec: 0,
                  captions: captionsOn,
                })
              }
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-gold-500/70 bg-pine-900 px-3 py-2 text-xs font-bold text-gold-300 hover:bg-pine-800 disabled:opacity-50"
            >
              <UiIcon name="refresh" className="h-3 w-3" />
              <span>0:00</span>
            </button>

            <button
              type="button"
              disabled={busy}
              onClick={() =>
                emitSync({
                  playing: isPlaying,
                  positionSec: currentPosSec,
                  captions: !captionsOn,
                })
              }
              className={`inline-flex cursor-pointer items-center rounded-full border px-3 py-2 text-[11px] font-extrabold tracking-wider uppercase transition-colors disabled:opacity-50 ${
                captionsOn
                  ? "border-gold-300 bg-crimson-600 text-cream-50 hover:bg-crimson-500"
                  : "border-cream-50/25 bg-pine-900 text-cream-200 hover:bg-pine-800"
              }`}
            >
              {captionsOn ? "Subtítulos ON" : "Subtítulos OFF"}
            </button>
          </div>

          <div className="mt-3 flex items-center gap-2.5">
            <span className="w-9 text-right font-mono text-[11px] text-gold-300">
              {formatClock(displayPosSec)}
            </span>
            <input
              type="range"
              min={0}
              max={MAX_SEEK_SECONDS}
              step={1}
              value={Math.round(displayPosSec)}
              aria-label="Posición del video en segundos"
              onChange={(e) => setSliderDraft(Number(e.target.value))}
              onPointerUp={() => {
                if (sliderDraft === null) return;
                const nextPos = sliderDraft;
                setSliderDraft(null);
                emitSync({
                  playing: isPlaying,
                  positionSec: nextPos,
                  captions: captionsOn,
                });
              }}
              onKeyUp={(e) => {
                if (
                  e.key === "ArrowLeft" ||
                  e.key === "ArrowRight" ||
                  e.key === "Home" ||
                  e.key === "End"
                ) {
                  const nextPos = Number((e.target as HTMLInputElement).value);
                  setSliderDraft(null);
                  emitSync({
                    playing: isPlaying,
                    positionSec: nextPos,
                    captions: captionsOn,
                  });
                }
              }}
              className="h-2 flex-1 cursor-pointer accent-gold-500"
            />
            <span className="w-9 font-mono text-[11px] text-cream-200/70">
              {formatClock(MAX_SEEK_SECONDS)}
            </span>
          </div>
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
            ref={iframeRef}
            key={iframeKey}
            src={embedUrl}
            title={challenge.title}
            loading="lazy"
            onLoad={handleIframeLoad}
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

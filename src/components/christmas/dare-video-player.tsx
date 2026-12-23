"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { holidayMusicBox } from "@/lib/audio/holiday-chimes";
import type { DareVideoChallenge } from "@/lib/domain/dare-media";
import type { DareMediaState } from "@/lib/domain/types";
import { loadYouTubeIframeApi, type YTPlayer } from "@/lib/youtube/iframe-api";
import { TimedDareStopwatch } from "./karaoke-player";
import { ChristmasStar, UiIcon } from "./ornaments";

export function DareVideoPlayer({
  challenge,
  compact = false,
  tvMode = false,
  dareStartedAt = null,
  mediaState = null,
  serverOffsetMs = 0,
  isOrganizer = false,
  busy = false,
  onSyncMedia,
  onStartTvMedia,
  onStopTvMedia,
}: {
  challenge: DareVideoChallenge;
  compact?: boolean;
  tvMode?: boolean;
  dareStartedAt?: string | null;
  mediaState?: DareMediaState | null;
  serverOffsetMs?: number;
  isOrganizer?: boolean;
  busy?: boolean;
  isProjectingTv?: boolean;
  onSyncMedia?: (next: {
    playing: boolean;
    positionSec: number;
    captions: boolean;
    fullscreen?: boolean;
    reloadId?: string;
  }) => void;
  onStartTvMedia?: () => void;
  onStopTvMedia?: () => void;
}) {
  const isHostMode = isOrganizer && !tvMode;

  // TV YT.Player refs & error recovery state
  const tvContainerRef = useRef<HTMLDivElement | null>(null);
  const tvPlayerRef = useRef<YTPlayer | null>(null);
  const tvReadyRef = useRef(false);
  const tvHasStartedRef = useRef(false);
  const tvLastAppliedKeyRef = useRef<string>("");
  const autoRetryCountRef = useRef(0);
  const watchdogRestartsRef = useRef(0);
  const [tvError, setTvError] = useState(false);
  const [localReloadKey, setLocalReloadKey] = useState(0);

  // Host YT.Player refs
  const hostContainerRef = useRef<HTMLDivElement | null>(null);
  const hostPlayerRef = useRef<YTPlayer | null>(null);
  const playerReadyRef = useRef(false);
  const isPlayingRef = useRef(false);
  const lastReportedTimeRef = useRef<number>(0);

  // Host laptop defaults to muted so audio plays on the TV instead of echoing on the laptop
  const [userMuteOverride, setUserMuteOverride] = useState<boolean | null>(
    null
  );
  const effectiveMuted = userMuteOverride ?? true;
  const effectiveMutedRef = useRef(effectiveMuted);

  const captionsOn = Boolean(mediaState?.captions);
  const captionsRef = useRef(captionsOn);
  const fullscreenOn = Boolean(mediaState?.fullscreen);
  const fullscreenRef = useRef(fullscreenOn);
  const reloadId = mediaState?.reloadId ?? "";
  const mediaStateRef = useRef<DareMediaState | null>(mediaState);
  const serverOffsetRef = useRef(serverOffsetMs);
  const onSyncMediaRef = useRef(onSyncMedia);

  useEffect(() => {
    captionsRef.current = captionsOn;
  }, [captionsOn]);

  useEffect(() => {
    fullscreenRef.current = fullscreenOn;
  }, [fullscreenOn]);

  useEffect(() => {
    mediaStateRef.current = mediaState;
  }, [mediaState]);

  useEffect(() => {
    serverOffsetRef.current = serverOffsetMs;
  }, [serverOffsetMs]);

  useEffect(() => {
    onSyncMediaRef.current = onSyncMedia;
  }, [onSyncMedia]);

  useEffect(() => {
    effectiveMutedRef.current = effectiveMuted;
    if (!isHostMode || !playerReadyRef.current || !hostPlayerRef.current) return;
    try {
      if (effectiveMuted) {
        hostPlayerRef.current.mute();
      } else {
        hostPlayerRef.current.unMute();
      }
    } catch {
      // Ignore transient YouTube player state errors
    }
  }, [effectiveMuted, isHostMode]);

  // Pause ambient holiday music box while a video/karaoke challenge is on screen
  useEffect(() => {
    holidayMusicBox.stop();
  }, [challenge.id]);

  // Reset auto-retry counter when switching video or triggered by host reload
  useEffect(() => {
    autoRetryCountRef.current = 0;
    watchdogRestartsRef.current = 0;
  }, [challenge.id, reloadId]);

  // Helper to apply a DareMediaState onto the TV YT.Player with server-clock compensation
  const applyRemoteStateToTv = useCallback((state: DareMediaState) => {
    const player = tvPlayerRef.current;
    if (!tvReadyRef.current || !player) return;

    // Never seek/pause an unstarted player: doing so replaces YouTube's thumbnail with a solid black frame
    if (!state.playing && !tvHasStartedRef.current) {
      return;
    }

    let targetSec = Math.max(0, Math.round(state.positionSec));
    if (state.playing && state.updatedAt) {
      const updatedMs = new Date(state.updatedAt).getTime();
      if (!Number.isNaN(updatedMs)) {
        const alignedNow = Date.now() + serverOffsetRef.current;
        const elapsed = Math.min(
          Math.max(0, (alignedNow - updatedMs) / 1000),
          3
        );
        targetSec = Math.max(0, Math.round(state.positionSec + elapsed));
      }
    }

    try {
      const currentTvTime = Math.max(0, player.getCurrentTime());
      const shouldSeek =
        Math.abs(currentTvTime - targetSec) > 1.2 &&
        !(targetSec === 0 && currentTvTime < 1.2);

      if (state.playing) {
        tvHasStartedRef.current = true;
        if (shouldSeek) {
          player.seekTo(targetSec, true);
        }
        player.playVideo();
      } else {
        if (shouldSeek) {
          player.seekTo(targetSec, true);
        }
        player.pauseVideo();
      }
    } catch {
      // Ignore transient YouTube player state errors
    }
  }, []);

  // Host mode: mount real YouTube IFrame API player and mirror play/pause/seek live to TV
  useEffect(() => {
    if (!isHostMode || !hostContainerRef.current) return;

    let cancelled = false;
    let seekInterval: ReturnType<typeof setInterval> | null = null;
    const container = hostContainerRef.current;

    const targetDiv = document.createElement("div");
    targetDiv.className = "h-full w-full";
    container.innerHTML = "";
    container.appendChild(targetDiv);

    playerReadyRef.current = false;
    isPlayingRef.current = false;
    fullscreenRef.current = false;
    lastReportedTimeRef.current = 0;

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;

        const player = new YT.Player(targetDiv, {
          videoId: challenge.youtubeId,
          host: "https://www.youtube.com",
          width: "100%",
          height: "100%",
          playerVars: {
            enablejsapi: 1,
            origin: window.location.origin,
            start: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            iv_load_policy: 3,
            fs: 1,
            mute: effectiveMutedRef.current ? 1 : 0,
            cc_load_policy: captionsRef.current ? 1 : 0,
            cc_lang_pref: "es",
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              playerReadyRef.current = true;
              hostPlayerRef.current = event.target;
              if (effectiveMutedRef.current) {
                try {
                  event.target.mute();
                } catch {
                  // Ignore
                }
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              const state = event.data;
              let currentPos = lastReportedTimeRef.current;
              try {
                currentPos = Math.max(0, event.target.getCurrentTime());
              } catch {
                // Keep last known position
              }
              const roundedPos = Math.floor(currentPos);

              if (state === YT.PlayerState.PLAYING) {
                if (effectiveMutedRef.current) {
                  try {
                    event.target.mute();
                  } catch {
                    // Ignore
                  }
                }
                isPlayingRef.current = true;
                lastReportedTimeRef.current = currentPos;
                onSyncMediaRef.current?.({
                  playing: true,
                  positionSec: roundedPos,
                  captions: captionsRef.current,
                });
              } else if (
                state === YT.PlayerState.PAUSED ||
                state === YT.PlayerState.ENDED
              ) {
                isPlayingRef.current = false;
                lastReportedTimeRef.current = currentPos;
                onSyncMediaRef.current?.({
                  playing: false,
                  positionSec: roundedPos,
                  captions: captionsRef.current,
                });
              }
            },
          },
        });

        hostPlayerRef.current = player;

        // Detect scrubbing / jumps on the host YouTube progress bar and mirror them to TV
        seekInterval = setInterval(() => {
          if (cancelled || !playerReadyRef.current || !hostPlayerRef.current) {
            return;
          }
          let actual = lastReportedTimeRef.current;
          try {
            actual = Math.max(0, hostPlayerRef.current.getCurrentTime());
          } catch {
            return;
          }
          const expected =
            lastReportedTimeRef.current + (isPlayingRef.current ? 0.5 : 0);
          if (Math.abs(actual - expected) > 1.8) {
            onSyncMediaRef.current?.({
              playing: isPlayingRef.current,
              positionSec: Math.floor(actual),
              captions: captionsRef.current,
            });
          }
          lastReportedTimeRef.current = actual;
        }, 500);
      })
      .catch(() => {
        // Silently ignore if script fails to load (user still has "Abrir en YouTube")
      });

    return () => {
      cancelled = true;
      playerReadyRef.current = false;
      isPlayingRef.current = false;
      if (seekInterval) {
        clearInterval(seekInterval);
      }
      try {
        hostPlayerRef.current?.destroy();
      } catch {
        // Ignore teardown errors
      }
      hostPlayerRef.current = null;
      container.innerHTML = "";
    };
  }, [isHostMode, challenge.id, challenge.youtubeId]);

  // TV mode: mount real YT.Player using youtube.com origin (prevents Chromecast OOPIF crashes)
  useEffect(() => {
    if (!tvMode || !tvContainerRef.current) return;

    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | null = null;
    const container = tvContainerRef.current;

    const targetDiv = document.createElement("div");
    targetDiv.className = "h-full w-full";
    container.innerHTML = "";
    container.appendChild(targetDiv);

    tvReadyRef.current = false;
    tvHasStartedRef.current = false;
    tvLastAppliedKeyRef.current = "";

    void loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled) return;

        const player = new YT.Player(targetDiv, {
          videoId: challenge.youtubeId,
          host: "https://www.youtube.com",
          width: "100%",
          height: "100%",
          playerVars: {
            enablejsapi: 1,
            origin: window.location.origin,
            start: 0,
            rel: 0,
            modestbranding: 1,
            playsinline: 1,
            iv_load_policy: 3,
            fs: 0,
            controls: 0,
            disablekb: 1,
            mute: 0,
            cc_load_policy: captionsOn ? 1 : 0,
            cc_lang_pref: "es",
          },
          events: {
            onReady: (event) => {
              if (cancelled) return;
              tvReadyRef.current = true;
              tvPlayerRef.current = event.target;
              setTvError(false);
              try {
                // Lower decode load so weak Chromecast / Smart TV renderers do not crash
                event.target.setPlaybackQuality("large");
              } catch {
                // Ignore
              }
              const currentMedia = mediaStateRef.current;
              if (currentMedia) {
                tvLastAppliedKeyRef.current = `${currentMedia.updatedAt}-${currentMedia.playing}-${currentMedia.positionSec}`;
                applyRemoteStateToTv(currentMedia);
              }
            },
            onStateChange: (event) => {
              if (cancelled) return;
              if (event.data === YT.PlayerState.PLAYING) {
                try {
                  event.target.setPlaybackQuality("large");
                } catch {
                  // Ignore
                }
              }
            },
            onError: () => {
              if (cancelled) return;
              if (autoRetryCountRef.current < 1) {
                autoRetryCountRef.current += 1;
                retryTimer = setTimeout(() => {
                  if (!cancelled) {
                    setLocalReloadKey((k) => k + 1);
                  }
                }, 800);
              } else {
                setTvError(true);
              }
            },
          },
        });

        tvPlayerRef.current = player;
      })
      .catch(() => {
        if (!cancelled) {
          setTvError(true);
        }
      });

    return () => {
      cancelled = true;
      tvReadyRef.current = false;
      tvHasStartedRef.current = false;
      if (retryTimer) {
        clearTimeout(retryTimer);
      }
      try {
        tvPlayerRef.current?.destroy();
      } catch {
        // Ignore teardown errors
      }
      tvPlayerRef.current = null;
      container.innerHTML = "";
    };
  }, [
    tvMode,
    challenge.id,
    challenge.youtubeId,
    captionsOn,
    reloadId,
    localReloadKey,
    applyRemoteStateToTv,
  ]);

  // TV guard 1: never let the browser/YouTube put the TV page in native fullscreen on its own
  useEffect(() => {
    if (!tvMode) return;
    const handleFs = () => {
      if (document.fullscreenElement && !mediaStateRef.current?.fullscreen) {
        void document.exitFullscreen?.().catch(() => {});
      }
    };
    document.addEventListener("fullscreenchange", handleFs);
    return () => document.removeEventListener("fullscreenchange", handleFs);
  }, [tvMode]);

  // TV guard 2: watchdog remounts the player if it should be playing but the clock is frozen (crashed iframe)
  useEffect(() => {
    if (!tvMode) return;
    let lastT = -1;
    let stalled = 0;
    const id = setInterval(() => {
      const st = mediaStateRef.current;
      const player = tvPlayerRef.current;
      if (!st?.playing || !tvReadyRef.current || !player) {
        lastT = -1;
        stalled = 0;
        return;
      }
      let t = -1;
      try {
        t = player.getCurrentTime();
      } catch {
        // Dead iframe: treated as stalled
      }
      if (Math.abs(t - lastT) < 0.2) {
        stalled += 1;
      } else {
        stalled = 0;
      }
      lastT = t;
      if (stalled >= 3 && watchdogRestartsRef.current < 3) {
        watchdogRestartsRef.current += 1;
        stalled = 0;
        lastT = -1;
        setLocalReloadKey((k) => k + 1);
      }
    }, 3000);
    return () => clearInterval(id);
  }, [tvMode]);

  // Apply incoming mediaState changes to TV YT.Player without reloading
  useEffect(() => {
    if (!tvMode || !mediaState || !tvReadyRef.current) return;
    const key = `${mediaState.updatedAt}-${mediaState.playing}-${mediaState.positionSec}`;
    if (tvLastAppliedKeyRef.current === key) return;
    tvLastAppliedKeyRef.current = key;
    applyRemoteStateToTv(mediaState);
  }, [tvMode, mediaState, applyRemoteStateToTv]);

  // TV fullscreen is ONLY changed by the explicit host button, never by browser fullscreen events

  function getHostCurrentPosition(): number {
    let pos = mediaState?.positionSec ?? 0;
    if (playerReadyRef.current && hostPlayerRef.current) {
      try {
        pos = Math.max(0, Math.floor(hostPlayerRef.current.getCurrentTime()));
      } catch {
        // Use fallback position
      }
    }
    return Math.floor(pos);
  }

  function handleToggleSubtitles() {
    if (!onSyncMedia) return;
    const playingNow = isHostMode
      ? isPlayingRef.current
      : Boolean(mediaState?.playing);
    onSyncMedia({
      playing: playingNow,
      positionSec: getHostCurrentPosition(),
      captions: !captionsOn,
    });
  }

  function handleToggleTvFullscreen() {
    if (!onSyncMedia) return;
    const nextFs = !fullscreenOn;
    fullscreenRef.current = nextFs;
    const playingNow = isHostMode
      ? isPlayingRef.current
      : Boolean(mediaState?.playing);
    onSyncMedia({
      playing: playingNow,
      positionSec: getHostCurrentPosition(),
      captions: captionsOn,
      fullscreen: nextFs,
    });
  }

  function handleReloadTvPlayer() {
    if (!onSyncMedia) return;
    fullscreenRef.current = false;
    onSyncMedia({
      playing: false,
      positionSec: getHostCurrentPosition(),
      captions: captionsOn,
      fullscreen: false,
      reloadId: String(Date.now()),
    });
  }

  const captionsFlag = captionsOn ? 1 : 0;
  const guestEmbedUrl = `https://www.youtube.com/embed/${challenge.youtubeId}?start=0&rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&cc_load_policy=${captionsFlag}&cc_lang_pref=es`;
  const watchUrl = `https://www.youtube.com/watch?v=${challenge.youtubeId}`;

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

      {/* Compact Host Mirror Status & Audio/Subtitle/Fullscreen/Reload Toggles */}
      {isHostMode && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-gold-500/50 bg-pine-950 px-3.5 py-2.5">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-gold-300">
            <span className="h-2 w-2 shrink-0 rounded-full bg-gold-500" />
            <span>Lo que reproduzcas aquí se sincroniza en la TV</span>
          </span>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setUserMuteOverride(!effectiveMuted)}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase transition-colors ${
                effectiveMuted
                  ? "border-gold-300 bg-gold-500 text-pine-950 hover:bg-gold-300"
                  : "border-cream-50/25 bg-pine-900 text-cream-200 hover:bg-pine-800"
              }`}
            >
              <UiIcon
                name={effectiveMuted ? "volumeOff" : "volumeOn"}
                className="h-3 w-3"
              />
              <span>
                {effectiveMuted
                  ? "Audio solo en TV (Compu silenciada)"
                  : "Audio en compu"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleSubtitles}
              className={`inline-flex cursor-pointer items-center rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase transition-colors ${
                captionsOn
                  ? "border-gold-300 bg-crimson-600 text-cream-50 hover:bg-crimson-500"
                  : "border-cream-50/25 bg-pine-900 text-cream-200 hover:bg-pine-800"
              }`}
            >
              {captionsOn ? "Subtítulos TV ON" : "Subtítulos TV OFF"}
            </button>

            <button
              type="button"
              onClick={handleToggleTvFullscreen}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-extrabold tracking-wider uppercase transition-colors ${
                fullscreenOn
                  ? "border-gold-300 bg-gold-500 text-pine-950 hover:bg-gold-300"
                  : "border-cream-50/25 bg-pine-900 text-cream-200 hover:bg-pine-800"
              }`}
            >
              <UiIcon name="fullscreen" className="h-3 w-3" />
              <span>
                {fullscreenOn ? "Salir grande en TV" : "Video grande en TV"}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReloadTvPlayer}
              title="Recargar el reproductor de YouTube en la TV"
              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cream-50/25 bg-pine-900 px-3 py-1 text-[10px] font-extrabold tracking-wider text-cream-200 uppercase transition-colors hover:bg-pine-800"
            >
              <UiIcon name="refresh" className="h-3 w-3" />
              <span>Recargar TV</span>
            </button>
          </div>
        </div>
      )}

      {/* Embedded YouTube Player */}
      <div
        className={
          tvMode && fullscreenOn
            ? "fixed inset-0 z-50 flex h-screen w-screen items-center justify-center bg-pine-950"
            : `overflow-hidden rounded-xl border border-gold-500/50 bg-pine-950 ${
                compact ? "mt-2.5" : "mt-3"
              }`
        }
      >
        <div
          className={
            tvMode && fullscreenOn
              ? "relative h-full w-full"
              : `relative aspect-video w-full ${compact ? "max-h-[56vh]" : ""}`
          }
        >
          {isHostMode ? (
            <div
              ref={hostContainerRef}
              className="absolute inset-0 h-full w-full"
            />
          ) : tvMode ? (
            <>
              <div
                ref={tvContainerRef}
                className="absolute inset-0 h-full w-full"
              />
              {tvError && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-pine-950 px-6 text-center">
                  <ChristmasStar className="h-8 w-8 text-gold-300" />
                  <p className="font-display text-lg font-bold text-cream-50">
                    No se pudo cargar el video en la TV.
                  </p>
                  <p className="max-w-md text-xs text-cream-200/80">
                    Toca «Recargar TV» desde el panel del anfitrión para
                    restablecerlo.
                  </p>
                </div>
              )}
            </>
          ) : (
            <iframe
              key={`${challenge.id}-guest`}
              src={guestEmbedUrl}
              title={challenge.title}
              loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          )}
        </div>
      </div>

      {/* Unified countdown stopwatch synced directly with TV (independent from video) */}
      <TimedDareStopwatch
        key={`${challenge.id}-${challenge.durationSec}-${dareStartedAt ?? "idle"}`}
        seconds={challenge.durationSec}
        syncedStartedAt={dareStartedAt}
        tvMode={tvMode}
        onRemoteStart={isHostMode ? onStartTvMedia : undefined}
        onRemoteStop={isHostMode ? onStopTvMedia : undefined}
        busy={busy}
      />
    </div>
  );
}

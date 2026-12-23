"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  CelebrationBurstCanvas,
  FairyGarland,
  SnowfallCanvas,
} from "@/components/christmas/atmosphere";
import { ChristmasCountdown } from "@/components/christmas/christmas-countdown";
import { InteractiveBauble } from "@/components/christmas/interactive-bauble";
import {
  InteractiveGiftBox,
  InteractiveHangingStar,
  InteractiveSnowyPine,
  InteractiveTwinkleStar,
} from "@/components/christmas/interactive-ornaments";
import { HolidayMusicPlayer } from "@/components/christmas/music-player";
import { PhotoRecapStudio } from "@/components/christmas/photo-recap-studio";
import {
  ChristmasStar,
  ChristmasTreeCrest,
  ChristmasWreath,
  GiftBoxIllustration,
  HollySprig,
  PineBoughCorner,
  PineCornerOrnament,
  UiIcon,
  WinterPineSkyline,
} from "@/components/christmas/ornaments";
import { QrCard } from "@/components/christmas/qr-card";
import { RevealEnvelope } from "@/components/christmas/reveal-envelope";
import {
  holidayMusicBox,
  playCountdownTick,
  playDareShuffleChime,
  playGiftPopChime,
  playOrnamentChime,
  playRevealFanfare,
  playSnowShakeChime,
  playStarTwinkleChime,
  playSummaryChord,
} from "@/lib/audio/holiday-chimes";
import type {
  LiveRoomSnapshot,
  OrnamentSfxKind,
  RevealAction,
} from "@/lib/domain/types";

const POLL_INTERVAL_MS = 1000;

type PresentationRequestCtor = new (urls: string[]) => {
  start(): Promise<unknown>;
};

export function LiveRevealRoom({
  code,
  tvMode = false,
}: {
  code: string;
  tvMode?: boolean;
}) {
  const [snapshot, setSnapshot] = useState<LiveRoomSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);

  // Server clock alignment for exact simultaneous reveal across TV & phones
  const serverOffsetRef = useRef<number>(0);
  const lastSnapshotKeyRef = useRef<string>("");
  const [serverOffsetMs, setServerOffsetMs] = useState<number>(0);
  const [countdownSecondsLeft, setCountdownSecondsLeft] = useState<number | null>(
    null
  );
  const [countdownCompletedForAt, setCountdownCompletedForAt] = useState<
    string | null
  >(null);

  // Celebration burst trigger & Web Audio chimes toggle
  const [burstKey, setBurstKey] = useState<string>("");
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const lastSoundPhaseKeyRef = useRef<string>("");
  const lastTickNumberRef = useRef<number | null>(null);
  const lastSfxIdRef = useRef<string | null>(null);
  const sfxInitializedRef = useRef<boolean>(false);

  // UI toggles (supports TV-only, QR-only, or both side-by-side)
  const [showQrPanel, setShowQrPanel] = useState(false);
  const [showPhotosModal, setShowPhotosModal] = useState(false);
  const [photoCount, setPhotoCount] = useState<number>(0);
  const [countdownArrived, setCountdownArrived] = useState<boolean>(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [tvModalOpen, setTvModalOpen] = useState(false);
  const [isProjectingTv, setIsProjectingTv] = useState(false);
  const [castError, setCastError] = useState<string | null>(null);
  const [tvLinkCopied, setTvLinkCopied] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);

  const fetchSnapshot = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/events/${encodeURIComponent(code)}/live`,
        { cache: "no-store" }
      );
      if (response.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }
      if (!response.ok) {
        setSyncError("Reconectando con la sala...");
        setLoading(false);
        return;
      }

      const data = (await response.json()) as LiveRoomSnapshot;
      const serverTime = new Date(data.serverNow).getTime();
      const offset = serverTime - Date.now();
      serverOffsetRef.current = offset;
      setServerOffsetMs(offset);

      setSnapshot(data);
      setSyncError(null);
      setLoading(false);
    } catch {
      setSyncError("Sin conexión temporalmente. Reintentando...");
      setLoading(false);
    }
  }, [code]);

  // Real-time 1s polling loop (pauses cleanly when tab hidden)
  useEffect(() => {
    let active = true;

    const syncOnce = async () => {
      try {
        const response = await fetch(
          `/api/events/${encodeURIComponent(code)}/live`,
          { cache: "no-store" }
        );
        if (!active) return;
        if (response.status === 404) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        if (!response.ok) {
          setSyncError("Reconectando con la sala...");
          setLoading(false);
          return;
        }

        const data = (await response.json()) as LiveRoomSnapshot;
        if (!active) return;
        const serverTime = new Date(data.serverNow).getTime();
        const offset = serverTime - Date.now();
        serverOffsetRef.current = offset;
        setServerOffsetMs((prev) => (Math.abs(prev - offset) > 400 ? offset : prev));
        const snapshotKey = JSON.stringify({ ...data, serverNow: "" });
        if (snapshotKey !== lastSnapshotKeyRef.current) {
          lastSnapshotKeyRef.current = snapshotKey;
          setSnapshot(data);
        }
        setSyncError(null);
        setLoading(false);
      } catch {
        if (!active) return;
        setSyncError("Sin conexión temporalmente. Reintentando...");
        setLoading(false);
      }
    };

    void syncOnce();

    const pollMs = tvMode ? 700 : POLL_INTERVAL_MS;
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        void syncOnce();
      }
    }, pollMs);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        void syncOnce();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      active = false;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [code, tvMode]);

  // Synchronized countdown timer against server-aligned revealAt timestamp
  const revealPhase = snapshot?.event.revealPhase;
  const revealAt = snapshot?.event.revealAt;
  const currentStepIndex = snapshot?.event.currentStepIndex ?? -1;

  useEffect(() => {
    if (revealPhase !== "COUNTDOWN" || !revealAt) {
      lastTickNumberRef.current = null;
      return;
    }

    const targetMs = new Date(revealAt).getTime();

    const timer = setInterval(() => {
      const alignedNow = Date.now() + serverOffsetRef.current;
      const remainingMs = targetMs - alignedNow;

      if (remainingMs <= 0) {
        setCountdownSecondsLeft(0);
        setCountdownCompletedForAt(revealAt);
        setBurstKey(`reveal-${currentStepIndex}-${revealAt}`);
        if (soundEnabled) {
          playRevealFanfare();
        }
        clearInterval(timer);
      } else {
        const secs = remainingMs / 1000;
        const whole = Math.ceil(secs);
        if (whole !== lastTickNumberRef.current && whole <= 2) {
          lastTickNumberRef.current = whole;
          if (soundEnabled) {
            playCountdownTick(whole);
          }
        }
        setCountdownSecondsLeft(secs);
      }
    }, 50);

    return () => clearInterval(timer);
  }, [revealPhase, revealAt, currentStepIndex, soundEnabled]);

  // Synchronize Christmas carol background music onto the TV speakers
  const remoteMusicPlaying = Boolean(snapshot?.event.musicPlaying);
  const remoteMediaPlaying = Boolean(snapshot?.event.mediaState?.playing);
  useEffect(() => {
    if (!tvMode) return;
    if (remoteMusicPlaying && !remoteMediaPlaying) {
      holidayMusicBox.start();
    } else {
      holidayMusicBox.stop();
    }
  }, [tvMode, remoteMusicPlaying, remoteMediaPlaying]);

  useEffect(() => {
    if (!tvMode) return;
    return () => {
      holidayMusicBox.stop();
    };
  }, [tvMode]);

  // Play ornament tap SFX mirrored from the organizer onto the TV speakers
  const remoteSfx = snapshot?.event.mediaState?.sfx ?? null;
  const remoteSfxId = remoteSfx?.id ?? null;
  useEffect(() => {
    if (!tvMode || !snapshot) return;
    if (!sfxInitializedRef.current) {
      sfxInitializedRef.current = true;
      lastSfxIdRef.current = remoteSfxId;
      return;
    }
    if (!remoteSfx || !remoteSfxId || remoteSfxId === lastSfxIdRef.current) {
      return;
    }
    lastSfxIdRef.current = remoteSfxId;
    if (remoteSfx.kind === "bauble") {
      playOrnamentChime(remoteSfx.index);
    } else if (remoteSfx.kind === "star") {
      playStarTwinkleChime(remoteSfx.index);
    } else if (remoteSfx.kind === "pine") {
      playSnowShakeChime();
    } else if (remoteSfx.kind === "gift") {
      playGiftPopChime();
    }
  }, [tvMode, snapshot, remoteSfx, remoteSfxId]);

  // Trigger burst + chime when entering SUMMARY
  useEffect(() => {
    if (!snapshot) return;
    const phase = snapshot.event.revealPhase;
    const step = snapshot.event.currentStepIndex;
    const key = `${phase}-${step}`;

    if (lastSoundPhaseKeyRef.current === key) return;
    const prevKey = lastSoundPhaseKeyRef.current;
    lastSoundPhaseKeyRef.current = key;

    if (!prevKey) return;

    if (phase === "SUMMARY") {
      const t = setTimeout(() => {
        setBurstKey(`summary-${Date.now()}`);
        if (soundEnabled) playSummaryChord();
      }, 60);
      return () => clearTimeout(t);
    }
  }, [snapshot, soundEnabled]);

  const sendRevealAction = useCallback(
    async (
      action: RevealAction,
      mediaState?: {
        playing: boolean;
        positionSec: number;
        captions: boolean;
        fullscreen?: boolean;
        reloadId?: string;
      }
    ) => {
      if (busyAction) return;
      setBusyAction(true);
      setActionError(null);
      try {
        if (action === "REROLL_DARE" && soundEnabled) {
          playDareShuffleChime();
        }
        const res = await fetch(
          `/api/events/${encodeURIComponent(code)}/reveal`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(
              mediaState ? { action, mediaState } : { action }
            ),
          }
        );
        if (res.ok) {
          const updated = (await res.json()) as LiveRoomSnapshot;
          const offset = new Date(updated.serverNow).getTime() - Date.now();
          serverOffsetRef.current = offset;
          setServerOffsetMs(offset);
          setSnapshot(updated);
        } else {
          const errData = (await res.json().catch(() => null)) as {
            error?: string;
          } | null;
          if (errData?.error) {
            setActionError(errData.error);
          }
        }
      } finally {
        setBusyAction(false);
      }
    },
    [busyAction, code, soundEnabled]
  );

  // Dedicated non-blocking media sync so rapid play/seek/fullscreen updates never drop
  const syncMediaState = useCallback(
    async (mediaState: {
      playing: boolean;
      positionSec: number;
      captions: boolean;
      fullscreen?: boolean;
      reloadId?: string;
    }) => {
      try {
        const res = await fetch(
          `/api/events/${encodeURIComponent(code)}/reveal`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "SYNC_MEDIA", mediaState }),
          }
        );
        if (res.ok) {
          const updated = (await res.json()) as LiveRoomSnapshot;
          const offset = new Date(updated.serverNow).getTime() - Date.now();
          serverOffsetRef.current = offset;
          setServerOffsetMs(offset);
          setSnapshot(updated);
        }
      } catch {
        // Transient network hiccup; next host event or poll will resync
      }
    },
    [code]
  );

  const triggerTvSfx = useCallback(
    async (kind: OrnamentSfxKind, index = 0) => {
      try {
        await fetch(`/api/events/${encodeURIComponent(code)}/reveal`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "PLAY_SFX", sfx: { kind, index } }),
        });
      } catch {
        // Ignore transient network errors for optional ornament chimes
      }
    },
    [code]
  );

  // Keyboard shortcuts for TV / presentation organizer mode
  useEffect(() => {
    if (tvMode || !snapshot?.isOrganizer) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      const phase = snapshot.event.revealPhase;
      const effectiveRevealed =
        phase === "REVEALED" ||
        (phase === "COUNTDOWN" &&
          Boolean(snapshot.event.revealAt) &&
          countdownCompletedForAt === snapshot.event.revealAt);

      if (e.key === "q" || e.key === "Q") {
        setShowQrPanel((v) => !v);
      } else if ((e.key === "r" || e.key === "R") && phase === "MYSTERY") {
        if (snapshot.event.daresEnabled) {
          void sendRevealAction("REROLL_DARE");
        }
      } else if (e.key === "ArrowRight" || e.key === " " || e.key === "Enter") {
        if (snapshot.event.status === "DRAFT") return;
        e.preventDefault();
        if (phase === "LOBBY") {
          void sendRevealAction("START");
        } else if (phase === "MYSTERY") {
          void sendRevealAction("REVEAL_CURRENT");
        } else if (effectiveRevealed) {
          void sendRevealAction("NEXT");
        }
      } else if (e.key === "ArrowLeft") {
        if (phase !== "LOBBY") {
          e.preventDefault();
          void sendRevealAction("PREVIOUS");
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tvMode, snapshot, countdownCompletedForAt, countdownArrived, sendRevealAction]);

  async function handleUnlockOrganizer(e: React.FormEvent) {
    e.preventDefault();
    setPinError(null);
    const res = await fetch(`/api/events/${encodeURIComponent(code)}/auth`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pin: pinInput }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setPinError(data.error || "Clave incorrecta.");
      return;
    }
    setPinInput("");
    setPinModalOpen(false);
    await fetchSnapshot();
  }

  function handleToggleFullscreen() {
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen?.();
    } else {
      void document.exitFullscreen?.();
    }
  }

  function getTvUrl(): string {
    const safeCode = encodeURIComponent(code.toUpperCase());
    if (typeof window === "undefined") {
      return `/sala/${safeCode}/tv`;
    }
    return `${window.location.origin}/sala/${safeCode}/tv`;
  }

  // Restore whether this host session is currently projecting to a TV
  useEffect(() => {
    if (tvMode) return;
    const timer = setTimeout(() => {
      try {
        if (sessionStorage.getItem(`navidad-tv-projecting-${code}`) === "1") {
          setIsProjectingTv(true);
        }
      } catch {
        // Ignore storage access errors
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [code, tvMode]);

  function markProjectingTv() {
    setIsProjectingTv(true);
    try {
      sessionStorage.setItem(`navidad-tv-projecting-${code}`, "1");
    } catch {
      // Ignore storage access errors
    }
    if (
      snapshot?.isOrganizer &&
      (snapshot.event.mediaState?.playing ||
        snapshot.event.mediaState?.fullscreen)
    ) {
      void syncMediaState({
        playing: false,
        positionSec: 0,
        captions: Boolean(snapshot.event.mediaState?.captions),
        fullscreen: false,
      });
    }
  }

  async function handleNativeCast() {
    setCastError(null);
    const tvUrl = getTvUrl();
    const PresentationRequestApi = (
      window as unknown as { PresentationRequest?: PresentationRequestCtor }
    ).PresentationRequest;

    if (!PresentationRequestApi) {
      setCastError(
        "Este navegador no soporta transmisión inalámbrica directa (Presentation API). Usa la opción de ventana limpia para HDMI / 2da pantalla, o abre este enlace en el navegador de la TV."
      );
      return;
    }

    try {
      const request = new PresentationRequestApi([tvUrl]);
      await request.start();
      markProjectingTv();
      setTvModalOpen(false);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg.toLowerCase().includes("cancel") || msg.toLowerCase().includes("abort")) {
        return;
      }
      setCastError(
        "No encontramos una TV o Chromecast disponible. Puedes abrir la ventana limpia para HDMI / 2da pantalla o copiar el enlace para abrirlo en la TV."
      );
    }
  }

  function handleOpenTvWindow() {
    setCastError(null);
    markProjectingTv();
    window.open(getTvUrl(), "navidad-tv", "noopener,noreferrer");
    setTvModalOpen(false);
  }

  async function handleCopyTvLink() {
    try {
      await navigator.clipboard.writeText(getTvUrl());
      markProjectingTv();
      setTvLinkCopied(true);
      setTimeout(() => setTvLinkCopied(false), 2200);
    } catch {
      setCastError("No se pudo copiar automáticamente. Copia la URL desde la barra del navegador.");
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pine-900 px-4 text-cream-50">
        <div className="rounded-3xl border-2 border-gold-500 bg-pine-950 px-10 py-8 text-center">
          <ChristmasWreath className="mx-auto h-14 w-14" />
          <p className="mt-4 font-display text-2xl">
            Conectando con la sala navideña...
          </p>
        </div>
      </div>
    );
  }

  if (notFound || !snapshot) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pine-900 px-4 text-cream-50">
        <div className="max-w-md rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-center text-ink-900">
          <div className="rounded-[1.5rem] border border-gold-500 px-8 py-10">
            <p className="text-xs font-bold tracking-wider text-crimson-600 uppercase">
              Sala inexistente
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-pine-900">
              No encontramos la sala {code}
            </h1>
            <Link
              href="/"
              className="btn-letterpress mt-6 inline-flex items-center gap-2 rounded-full border border-pine-900 bg-pine-900 px-6 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-800"
            >
              <UiIcon name="arrowLeft" className="h-4 w-4" />
              <span>Volver al inicio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const {
    event,
    isOrganizer,
    currentCard,
    revealedPairs,
    participantStatuses,
  } = snapshot;

  const effectiveOrganizer = tvMode ? false : isOrganizer;

  const isCountdownFinishedLocally =
    event.revealPhase === "COUNTDOWN" &&
    Boolean(event.revealAt) &&
    countdownCompletedForAt === event.revealAt;

  const displayPhase = isCountdownFinishedLocally
    ? "REVEALED"
    : event.revealPhase;

  const isLastStep =
    event.currentStepIndex >= event.totalParticipants - 1 &&
    event.totalParticipants > 0;

  const isTvFullscreenActive =
    tvMode && Boolean(event.mediaState?.fullscreen);

  return (
    <div
      className={`relative flex min-h-screen flex-col overflow-x-hidden bg-pine-900 text-cream-50 ${
        tvMode ? "tv-lite" : ""
      }`}
    >
      {/* 60fps Flat Geometric Snowfall (disabled in TV mode to keep Chromecast smooth) */}
      {!tvMode && <SnowfallCanvas density={46} tone="dark" />}

      {/* 60fps Flat Paper Confetti & Gold Star Burst on Every Reveal */}
      {(!tvMode || burstKey) && <CelebrationBurstCanvas triggerKey={burstKey} />}

      {/* Lush pine boughs + interactive baubles anchored to the top garland (scroll naturally with the page) */}
      <PineBoughCorner className="pointer-events-none absolute top-14 left-0 z-0 hidden h-32 w-48 lg:block" />
      <PineBoughCorner className="pointer-events-none absolute top-14 right-0 z-0 hidden h-32 w-48 -scale-x-100 lg:block" />

      <div className="absolute top-16 left-5 z-10 hidden gap-2 xl:flex">
        <InteractiveBauble
          variant="crimson"
          className="h-32 w-12"
          pitchIndex={0}
          idleClass={tvMode ? "" : "animate-bauble-slow"}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("bauble", 0) : undefined}
        />
        <InteractiveHangingStar
          variant="gold"
          className="h-36 w-13"
          noteIndex={1}
          idleClass={tvMode ? "" : "animate-bauble-slower"}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("star", 1) : undefined}
        />
        <InteractiveBauble
          variant="snowflake"
          className="h-26 w-11"
          pitchIndex={2}
          idleClass={tvMode ? "" : "animate-bauble-slow"}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("bauble", 2) : undefined}
        />
      </div>
      <div className="absolute top-16 right-5 z-10 hidden gap-2 xl:flex">
        <InteractiveBauble
          variant="snowflake"
          className="h-26 w-11"
          pitchIndex={2}
          idleClass={tvMode ? "" : "animate-bauble-slow"}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("bauble", 2) : undefined}
        />
        <InteractiveHangingStar
          variant="gold"
          className="h-36 w-13"
          noteIndex={4}
          idleClass={tvMode ? "" : "animate-bauble-slower"}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("star", 4) : undefined}
        />
        <InteractiveBauble
          variant="crimson"
          className="h-32 w-12"
          pitchIndex={3}
          idleClass={tvMode ? "" : "animate-bauble-slow"}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("bauble", 3) : undefined}
        />
      </div>

      {/* Interactive Twinkling Sky Stars anchored near the top stage */}
      <div className="absolute top-48 left-12 z-10 hidden lg:block">
        <InteractiveTwinkleStar
          className="h-6 w-6"
          noteIndex={0}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("star", 0) : undefined}
        />
      </div>
      <div className="absolute top-64 left-24 z-10 hidden xl:block">
        <InteractiveTwinkleStar
          className="h-4 w-4"
          noteIndex={2}
          colorClass="text-cream-50"
          onTap={effectiveOrganizer ? () => void triggerTvSfx("star", 2) : undefined}
        />
      </div>
      <div className="absolute top-48 right-12 z-10 hidden lg:block">
        <InteractiveTwinkleStar
          className="h-6 w-6"
          noteIndex={4}
          onTap={effectiveOrganizer ? () => void triggerTvSfx("star", 4) : undefined}
        />
      </div>
      <div className="absolute top-64 right-24 z-10 hidden xl:block">
        <InteractiveTwinkleStar
          className="h-4 w-4"
          noteIndex={5}
          colorClass="text-cream-50"
          onTap={effectiveOrganizer ? () => void triggerTvSfx("star", 5) : undefined}
        />
      </div>

      {/* Top Bar */}
      <header className="relative z-20 border-b border-gold-500/40 bg-pine-950/95">
        <div
          className={`mx-auto flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 ${
            tvMode ? "max-w-[96vw]" : "max-w-6xl"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={
                effectiveOrganizer
                  ? `/evento/${encodeURIComponent(event.code)}/admin`
                  : "/"
              }
              title={
                effectiveOrganizer
                  ? "Volver al panel organizador"
                  : tvMode
                    ? "Vista de proyección TV"
                    : "Inicio"
              }
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-gold-500/70 bg-pine-900 transition-colors hover:bg-pine-800"
            >
              <ChristmasTreeCrest className="h-6 w-6" />
            </Link>
            <div className="min-w-0">
              <p className="truncate font-display text-lg font-bold text-cream-50 sm:text-xl">
                {event.title}
              </p>
              <div className="flex items-center gap-2 text-[11px] font-semibold tracking-[0.16em] text-gold-300 uppercase">
                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                  <span className="animate-live-ring absolute inline-flex h-full w-full rounded-full bg-gold-500" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-gold-500" />
                </span>
                <span>
                  {tvMode ? `Proyección TV · ${event.code}` : `En vivo · ${event.code}`}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tvMode ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowQrPanel((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    showQrPanel
                      ? "border-gold-500 bg-gold-500 text-pine-950"
                      : "border-gold-500/70 bg-pine-900 text-cream-50 hover:bg-pine-800"
                  }`}
                >
                  <UiIcon name="qr" className="h-3.5 w-3.5" />
                  <span>{showQrPanel ? "Ocultar QR" : "QR"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  title="Pantalla completa en la TV"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/60 bg-pine-900 px-3.5 py-2 text-[11px] font-bold tracking-wider text-cream-100 uppercase transition-colors hover:bg-pine-800"
                >
                  <UiIcon name="fullscreen" className="h-3.5 w-3.5" />
                  <span>Pantalla completa</span>
                </button>
              </>
            ) : (
              <>
                {effectiveOrganizer ? (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("TOGGLE_MUSIC")}
                    title={
                      event.musicPlaying
                        ? "Pausar música navideña en la TV"
                        : "Reproducir música navideña en la TV"
                    }
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-full border py-1.5 pr-4 pl-2 text-[11px] font-bold tracking-wider uppercase shadow-md transition-colors disabled:opacity-50 ${
                      event.musicPlaying
                        ? "border-gold-300 bg-gold-500 text-pine-950 hover:bg-gold-300"
                        : "border-gold-500/80 bg-pine-950 text-gold-300 hover:bg-pine-800"
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
                        event.musicPlaying
                          ? "border-pine-950/30 bg-crimson-600 text-cream-50"
                          : "border-gold-500 bg-pine-800 text-gold-300"
                      }`}
                    >
                      <UiIcon
                        name={event.musicPlaying ? "pause" : "play"}
                        className="h-3.5 w-3.5"
                      />
                    </span>
                    <span>{event.musicPlaying ? "Música TV ON" : "Música TV"}</span>
                  </button>
                ) : (
                  <HolidayMusicPlayer compact />
                )}

                <button
                  type="button"
                  onClick={() => setSoundEnabled((prev) => !prev)}
                  title={
                    soundEnabled
                      ? "Silenciar efectos de revelación"
                      : "Activar efectos de revelación"
                  }
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    soundEnabled
                      ? "border-gold-500/80 bg-pine-800 text-gold-300 hover:bg-pine-700"
                      : "border-cream-50/20 bg-pine-900 text-cream-200/70 hover:bg-pine-800"
                  }`}
                >
                  <UiIcon
                    name={soundEnabled ? "volumeOn" : "volumeOff"}
                    className="h-3.5 w-3.5"
                  />
                  <span className="hidden md:inline">
                    {soundEnabled ? "Efectos" : "Sin fx"}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowPhotosModal(true)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/80 bg-crimson-600 px-3.5 py-2 text-[11px] font-bold tracking-wider text-cream-50 uppercase transition-colors hover:bg-crimson-500"
                >
                  <UiIcon name="camera" className="h-3.5 w-3.5 text-gold-300" />
                  <span>{photoCount > 0 ? `Fotos (${photoCount})` : "Fotos"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowQrPanel((prev) => !prev)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-[11px] font-bold tracking-wider uppercase transition-colors ${
                    showQrPanel
                      ? "border-gold-500 bg-gold-500 text-pine-950"
                      : "border-gold-500/70 bg-pine-900 text-cream-50 hover:bg-pine-800"
                  }`}
                >
                  <UiIcon name="qr" className="h-3.5 w-3.5" />
                  <span>{showQrPanel ? "Ocultar QR" : "QR"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setCastError(null);
                    setTvModalOpen(true);
                  }}
                  title="Proyectar en TV de forma nativa"
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/80 bg-pine-800 px-3.5 py-2 text-[11px] font-bold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-700"
                >
                  <UiIcon name="screen" className="h-3.5 w-3.5" />
                  <span>Proyectar TV</span>
                </button>

                {effectiveOrganizer ? (
                  <Link
                    href={`/evento/${encodeURIComponent(event.code)}/admin`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-cream-50/25 bg-pine-800 px-3.5 py-2 text-[11px] font-bold tracking-wider text-cream-100 uppercase transition-colors hover:bg-pine-700"
                  >
                    <UiIcon name="lock" className="h-3.5 w-3.5 text-gold-300" />
                    <span>Admin</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPinModalOpen(true)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-50/25 bg-pine-900 px-3.5 py-2 text-[11px] font-bold tracking-wider text-cream-200 uppercase transition-colors hover:bg-pine-800"
                  >
                    <UiIcon name="lock" className="h-3.5 w-3.5" />
                    <span>Controlar</span>
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </header>

      {/* Lush festive garland hanging beneath top bar */}
      <div className="pointer-events-none relative z-10 w-full">
        <FairyGarland className="h-10 w-full" />
      </div>

      {syncError && (
        <div className="relative z-20 bg-crimson-600 px-4 py-1.5 text-center text-xs font-medium text-cream-50">
          {syncError}
        </div>
      )}

      {/* Main Stage */}
      <main
        className={`relative mx-auto flex w-full flex-1 flex-col items-center justify-center px-4 pt-2 pb-6 sm:px-6 ${
          isTvFullscreenActive ? "z-50" : "z-10"
        } ${tvMode ? "max-w-[96vw] sm:pb-6" : "max-w-6xl sm:pb-10"}`}
      >
        <div
          className={`grid w-full items-center gap-8 ${
            showQrPanel ? "lg:grid-cols-12" : "grid-cols-1"
          }`}
        >
          <div className={showQrPanel ? "lg:col-span-8" : "w-full"}>
            {/* DRAFT STATE (Not drawn yet) */}
            {event.status === "DRAFT" && (
              <div className="animate-editorial-scale mx-auto max-w-xl rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-center text-ink-900 shadow-2xl">
                <div className="rounded-[1.5rem] border border-gold-500/80 px-7 py-10">
                  <div className="inline-block">
                    <InteractiveGiftBox
                      className="mx-auto h-22 w-22"
                      onTap={effectiveOrganizer ? () => void triggerTvSfx("gift", 0) : undefined}
                    />
                  </div>
                  <p className="mt-4 text-xs font-bold tracking-wider text-gold-600 uppercase">
                    Preparando el sorteo
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold text-pine-900">
                    Todavía no se realizó el sorteo
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-ink-600">
                    Cuando el organizador cargue a todos los participantes y
                    envíe los correos, esta sala quedará lista para la
                    revelación de Navidad.
                  </p>
                  {effectiveOrganizer && (
                    <Link
                      href={`/evento/${encodeURIComponent(event.code)}/admin`}
                      className="btn-letterpress mt-6 inline-flex items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-7 py-3.5 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500"
                    >
                      <span>Volver al panel para sortear</span>
                      <UiIcon name="arrowRight" className="h-4 w-4" />
                    </Link>
                  )}
                </div>
              </div>
            )}

            {/* LOBBY STATE */}
            {event.status !== "DRAFT" && displayPhase === "LOBBY" && (
              tvMode ? (
                <div className="animate-editorial-scale mx-auto max-w-[92vw] rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-center text-ink-900 shadow-2xl xl:max-w-[1520px]">
                  <div className="relative rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-6 py-6 sm:px-9 sm:py-7">
                    <PineCornerOrnament className="pointer-events-none absolute top-3 left-3 h-11 w-11" />
                    <PineCornerOrnament className="pointer-events-none absolute top-3 right-3 h-11 w-11 -scale-x-100" />
                    <PineCornerOrnament className="pointer-events-none absolute bottom-3 left-3 h-11 w-11 -scale-y-100" />
                    <PineCornerOrnament className="pointer-events-none absolute bottom-3 right-3 h-11 w-11 -scale-x-100 -scale-y-100" />

                    <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                      {/* Left Column: Gift + Title + Date + Countdown */}
                      <div className="text-center lg:col-span-6">
                        <div className="inline-block">
                          <InteractiveGiftBox
                            className="mx-auto h-16 w-16"
                            onTap={effectiveOrganizer ? () => void triggerTvSfx("gift", 0) : undefined}
                          />
                        </div>
                        <p className="mt-2 text-xs font-bold tracking-[0.22em] text-crimson-600 uppercase">
                          Sala de Revelación en Vivo
                        </p>
                        <h1 className="mt-1 pb-1 font-display text-3xl leading-[1.12] font-bold text-pine-900 sm:text-4xl">
                          {event.title}
                        </h1>
                        {(event.eventDate || event.budget) && (
                          <p className="mt-1 font-editorial text-lg italic text-ink-600">
                            {[event.eventDate, event.budget]
                              .filter(Boolean)
                              .join(" · ")}
                          </p>
                        )}
                        {event.daresEnabled && (
                          <p className="mt-2 inline-flex items-center gap-2 rounded-full border border-gold-500 bg-gold-100 px-3.5 py-1 text-[11px] font-bold tracking-wider text-pine-900 uppercase">
                            <ChristmasStar className="h-3 w-3 text-crimson-600" />
                            <span>Modo retos y karaoke activado</span>
                          </p>
                        )}

                        <ChristmasCountdown
                          targetIso={event.startsAt}
                          onStatusChange={setCountdownArrived}
                        />
                      </div>

                      {/* Right Column: Confirmations Progress + Pills + Waiting Banner */}
                      <div className="text-center lg:col-span-6">
                        <div className="mx-auto max-w-md">
                          <div className="flex items-center justify-between text-xs font-bold tracking-[0.14em] text-pine-900 uppercase">
                            <span>Confirmaciones del grupo</span>
                            <span className="text-crimson-600">
                              {event.confirmedCount} de {event.totalParticipants}
                            </span>
                          </div>
                          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-cream-300 bg-cream-200">
                            <div
                              className="h-full rounded-full bg-pine-800 transition-all duration-500"
                              style={{
                                width: `${
                                  event.totalParticipants > 0
                                    ? Math.round(
                                        (event.confirmedCount /
                                          event.totalParticipants) *
                                          100
                                      )
                                    : 0
                                }%`,
                              }}
                            />
                          </div>
                        </div>

                        <div className="mt-4 flex max-h-[34vh] flex-wrap justify-center gap-2 overflow-y-auto px-1">
                          {participantStatuses.map((person) => (
                            <span
                              key={person.name}
                              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-display text-sm font-bold transition-colors ${
                                person.confirmed
                                  ? "border-pine-900 bg-pine-900 text-cream-50"
                                  : "border-cream-300 bg-cream-100 text-ink-600"
                              }`}
                            >
                              {person.confirmed ? (
                                <UiIcon
                                  name="check"
                                  className="h-3.5 w-3.5 text-gold-300"
                                />
                              ) : (
                                <span className="h-2 w-2 rounded-full bg-gold-500" />
                              )}
                              <span>{person.name}</span>
                              <span
                                className={`text-[10px] font-sans font-bold tracking-wider uppercase ${
                                  person.confirmed
                                    ? "text-gold-300"
                                    : "text-ink-600/75"
                                }`}
                              >
                                {person.confirmed ? "Confirmó" : "Pendiente"}
                              </span>
                            </span>
                          ))}
                        </div>

                        <div className="mt-5 rounded-2xl border border-pine-800/20 bg-pine-100 px-5 py-3 text-center text-sm font-semibold text-pine-900">
                          <div className="inline-flex items-center gap-2">
                            <ChristmasStar className="h-4 w-4 text-crimson-600 animate-star-twinkle" />
                            <span>
                              Sala pública en espera · El anfitrión iniciará la
                              revelación
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-normal text-ink-600">
                            Cuando comience, cada reto y cada sobre aparecerán
                            aquí en vivo.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="animate-editorial-scale mx-auto max-w-2xl rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-center text-ink-900 shadow-2xl">
                  <div className="relative rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-6 py-9 sm:px-12 sm:py-11">
                    <PineCornerOrnament className="pointer-events-none absolute top-3 left-3 h-12 w-12" />
                    <PineCornerOrnament className="pointer-events-none absolute top-3 right-3 h-12 w-12 -scale-x-100" />
                    <PineCornerOrnament className="pointer-events-none absolute bottom-3 left-3 h-12 w-12 -scale-y-100" />
                    <PineCornerOrnament className="pointer-events-none absolute bottom-3 right-3 h-12 w-12 -scale-x-100 -scale-y-100" />

                    <div className="inline-block">
                      <InteractiveGiftBox
                      className="mx-auto h-22 w-22"
                      onTap={effectiveOrganizer ? () => void triggerTvSfx("gift", 0) : undefined}
                    />
                    </div>

                  <p className="animate-editorial-up delay-75 mt-3 text-xs font-bold tracking-[0.22em] text-crimson-600 uppercase">
                    Sala de Revelación en Vivo
                  </p>
                  <h1 className="animate-curtain-reveal delay-150 mt-2 pb-1 font-display text-3xl leading-[1.15] font-bold text-pine-900 sm:text-5xl">
                    {event.title}
                  </h1>
                  {(event.eventDate || event.budget) && (
                    <p className="animate-editorial-up delay-225 mt-2 font-editorial text-xl italic text-ink-600">
                      {[event.eventDate, event.budget]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  )}

                  {event.daresEnabled && (
                    <p className="animate-editorial-up delay-225 mt-3 inline-flex items-center gap-2 rounded-full border border-gold-500 bg-gold-100 px-4 py-1 text-xs font-bold tracking-wider text-pine-900 uppercase">
                      <ChristmasStar className="h-3 w-3 text-crimson-600" />
                      <span>Modo retos y karaoke navideño activado</span>
                    </p>
                  )}

                  <ChristmasCountdown
                    targetIso={event.startsAt}
                    onStatusChange={setCountdownArrived}
                  />

                  <div className="my-5 flex items-center justify-center gap-3">
                    <span className="animate-rule-draw delay-225 h-0.5 w-14 rounded-full bg-gold-500" />
                    <HollySprig className="h-8 w-20" />
                    <span className="animate-rule-draw delay-225 h-0.5 w-14 rounded-full bg-gold-500" />
                  </div>

                  <div className="mx-auto max-w-md">
                    <div className="flex items-center justify-between text-xs font-bold tracking-[0.14em] text-pine-900 uppercase">
                      <span>Confirmaciones del grupo</span>
                      <span className="text-crimson-600">
                        {event.confirmedCount} de {event.totalParticipants}
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-cream-300 bg-cream-200">
                      <div
                        className="h-full rounded-full bg-pine-800 transition-all duration-500"
                        style={{
                          width: `${
                            event.totalParticipants > 0
                              ? Math.round(
                                  (event.confirmedCount /
                                    event.totalParticipants) *
                                    100
                                )
                              : 0
                          }%`,
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    {participantStatuses.map((person, idx) => (
                      <span
                        key={person.name}
                        style={{ animationDelay: `${Math.min(idx * 20, 220)}ms` }}
                        className={`animate-editorial-scale inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-display text-sm font-bold transition-colors ${
                          person.confirmed
                            ? "border-pine-900 bg-pine-900 text-cream-50"
                            : "border-cream-300 bg-cream-100 text-ink-600"
                        }`}
                      >
                        {person.confirmed ? (
                          <UiIcon
                            name="check"
                            className="h-3.5 w-3.5 text-gold-300"
                          />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-gold-500" />
                        )}
                        <span>{person.name}</span>
                        <span
                          className={`text-[10px] font-sans font-bold tracking-wider uppercase ${
                            person.confirmed
                              ? "text-gold-300"
                              : "text-ink-600/75"
                          }`}
                        >
                          {person.confirmed ? "Confirmó" : "Pendiente"}
                        </span>
                      </span>
                    ))}
                  </div>

                  {effectiveOrganizer ? (
                    <div className="mt-8 flex flex-col items-center gap-3">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={() => void sendRevealAction("START")}
                        className="btn-letterpress inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-crimson-700 bg-crimson-600 px-8 py-4 text-sm font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-60"
                      >
                        <ChristmasStar className="h-4 w-4 text-gold-300 animate-star-twinkle" />
                        <span>Comenzar la revelación</span>
                      </button>
                      {actionError && (
                        <p className="text-xs font-semibold text-crimson-600">
                          {actionError}
                        </p>
                      )}
                      <p className="text-xs text-ink-600">
                        {countdownArrived
                          ? "Tip: dale Play a la música navideña arriba y muestra el QR para conectar todos los celulares."
                          : "El cronómetro sigue corriendo para todos, pero como anfitrión puedes iniciar cuando quieras."}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-8 rounded-2xl border border-pine-800/20 bg-pine-100 px-5 py-3.5 text-center text-sm font-semibold text-pine-900">
                      <div className="inline-flex items-center gap-2">
                        <ChristmasStar className="h-4 w-4 text-crimson-600 animate-star-twinkle" />
                        <span>
                          Sala pública en espera · El anfitrión iniciará la
                          revelación
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-normal text-ink-600">
                        Mantén esta página abierta: cuando comience, cada reto y
                        cada sobre aparecerán aquí en vivo.
                      </p>
                    </div>
                  )}
                </div>
              </div>
              )
            )}

            {/* ACTIVE CARD: MYSTERY / COUNTDOWN / REVEALED */}
            {event.status !== "DRAFT" &&
              currentCard &&
              (displayPhase === "MYSTERY" ||
                displayPhase === "COUNTDOWN" ||
                displayPhase === "REVEALED") && (
                <div className="w-full">
                  <RevealEnvelope
                    stepNumber={event.currentStepIndex + 1}
                    totalSteps={event.totalParticipants}
                    receiverName={currentCard.receiverName}
                    giverName={currentCard.giverName}
                    dare={currentCard.dare}
                    phase={displayPhase}
                    countdownSecondsLeft={
                      displayPhase === "COUNTDOWN" ? countdownSecondsLeft : null
                    }
                    isOrganizer={effectiveOrganizer}
                    tvMode={tvMode}
                    dareStartedAt={event.dareStartedAt}
                    mediaState={event.mediaState}
                    serverOffsetMs={serverOffsetMs}
                    isProjectingTv={isProjectingTv}
                    busy={busyAction}
                    onRevealClick={() => void sendRevealAction("REVEAL_CURRENT")}
                    onRerollDare={() => void sendRevealAction("REROLL_DARE")}
                    onStartTvMedia={() => void sendRevealAction("START_DARE_MEDIA")}
                    onStopTvMedia={() => void sendRevealAction("STOP_DARE_MEDIA")}
                    onSyncMedia={(next) => void syncMediaState(next)}
                  />

                  {/* Rounded Progress Indicator Pills */}
                  <div
                    className={`flex flex-wrap items-center justify-center gap-2 ${
                      tvMode ? "mt-3" : "mt-6"
                    }`}
                    aria-label="Progreso de sobres"
                  >
                    {Array.from({ length: event.totalParticipants }).map(
                      (_, idx) => {
                        const isCurrent = idx === event.currentStepIndex;
                        const isDone = idx < event.currentStepIndex;
                        return (
                          <span
                            key={idx}
                            className={`h-2.5 rounded-full transition-all duration-300 ${
                              isCurrent
                                ? "w-10 border border-gold-300 bg-crimson-600"
                                : isDone
                                  ? "w-2.5 bg-gold-500"
                                  : "w-2.5 bg-pine-700"
                            }`}
                          />
                        );
                      }
                    )}
                  </div>
                </div>
              )}

            {/* SUMMARY STATE */}
            {event.status !== "DRAFT" && displayPhase === "SUMMARY" && (
              <div className="animate-editorial-scale mx-auto max-w-4xl overflow-hidden rounded-[2rem] border-2 border-gold-500 bg-cream-50 text-ink-900 shadow-2xl">
                {/* Top Festive Candy-Stripe Trim */}
                <div aria-hidden="true" className="flex h-2.5 w-full overflow-hidden">
                  {Array.from({ length: 18 }).map((_, idx) => {
                    const mod = idx % 4;
                    const bg =
                      mod === 0
                        ? "bg-crimson-600"
                        : mod === 1
                          ? "bg-cream-50"
                          : mod === 2
                            ? "bg-pine-800"
                            : "bg-cream-50";
                    return <span key={idx} className={`h-full flex-1 -skew-x-24 ${bg}`} />;
                  })}
                </div>

                <div className="relative px-5 py-7 sm:px-9 sm:py-9">
                  <PineCornerOrnament className="pointer-events-none absolute top-3 left-3 h-12 w-12" />
                  <PineCornerOrnament className="pointer-events-none absolute top-3 right-3 h-12 w-12 -scale-x-100" />
                  <PineCornerOrnament className="pointer-events-none absolute bottom-3 left-3 h-12 w-12 -scale-y-100" />
                  <PineCornerOrnament className="pointer-events-none absolute bottom-3 right-3 h-12 w-12 -scale-x-100 -scale-y-100" />

                  {/* Celebratory Header */}
                  <div className="text-center">
                    <div className="inline-flex items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-4 py-1 text-[10px] font-extrabold tracking-[0.2em] text-cream-50 uppercase shadow-xs">
                      <ChristmasStar className="h-3 w-3 text-gold-300 animate-star-twinkle" />
                      <span>
                        {event.title} · {revealedPairs.length} regalos
                      </span>
                      <ChristmasStar className="h-3 w-3 text-gold-300 animate-star-twinkle" />
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-3">
                      <ChristmasWreath className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
                      <div className="text-left">
                        <p className="font-script text-3xl leading-none text-crimson-600 sm:text-4xl">
                          ¡Feliz Navidad!
                        </p>
                        <h2 className="mt-0.5 font-display text-2xl leading-tight font-extrabold text-pine-900 sm:text-4xl">
                          Todos los secretos revelados
                        </h2>
                      </div>
                    </div>
                  </div>

                  <div className="my-6 flex items-center justify-center gap-3">
                    <span className="h-0.5 w-16 rounded-full bg-gold-500" />
                    <HollySprig className="h-7 w-18" />
                    <span className="h-0.5 w-16 rounded-full bg-gold-500" />
                  </div>

                  {/* Balanced Centered Christmas Gift-Tag Cards (3-up on desktop, centered for any count) */}
                  <div className="flex flex-wrap justify-center gap-4">
                    {revealedPairs.map((pair, idx) => (
                      <div
                        key={pair.revealOrder}
                        style={{ animationDelay: `${Math.min(idx * 25, 260)}ms` }}
                        className="animate-editorial-up flex w-full flex-col overflow-hidden rounded-2xl border-2 border-gold-500/80 bg-cream-100 shadow-sm transition-transform duration-200 hover:-translate-y-0.5 sm:w-[calc(50%-0.5rem)] lg:w-[calc(33.333%-0.75rem)]"
                      >
                        {/* Gift-Tag Header Strip */}
                        <div className="flex items-center justify-between border-b border-gold-500/60 bg-pine-900 px-4 py-2 text-cream-50">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-[0.18em] text-gold-300 uppercase">
                            <ChristmasStar className="h-3 w-3 text-gold-300" />
                            <span>Regalo #{idx + 1}</span>
                          </span>
                          <GiftBoxIllustration className="h-5 w-5" />
                        </div>

                        {/* Giver -> Receiver Body */}
                        <div className="flex flex-1 flex-col items-center justify-center px-4 py-4 text-center">
                          <span className="text-[10px] font-extrabold tracking-[0.16em] text-ink-600 uppercase">
                            De parte de
                          </span>
                          <p className="mt-0.5 max-w-full truncate font-display text-2xl font-extrabold text-pine-900">
                            {pair.giverName}
                          </p>

                          <div className="my-2.5 flex w-full items-center justify-center gap-2">
                            <span className="h-px flex-1 bg-gold-500/50" />
                            <span className="rounded-full border border-gold-500/80 bg-gold-100 px-2.5 py-0.5 text-[9px] font-extrabold tracking-[0.16em] text-gold-600 uppercase">
                              le regaló a
                            </span>
                            <span className="h-px flex-1 bg-gold-500/50" />
                          </div>

                          <p className="max-w-full truncate font-display text-2xl font-extrabold text-crimson-600">
                            {pair.receiverName}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Celebratory Closing Banner + Photo Album & Recap Video CTA */}
                  <div className="mt-7 flex flex-col items-center gap-3 text-center">
                    <button
                      type="button"
                      onClick={() => setShowPhotosModal(true)}
                      className="btn-letterpress inline-flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-gold-500 bg-crimson-600 px-7 py-3.5 text-xs font-extrabold tracking-wider text-cream-50 uppercase shadow-lg hover:bg-crimson-500 sm:text-sm"
                    >
                      <UiIcon name="video" className="h-4 w-4 text-gold-300" />
                      <span>
                        Subir fotos y crear video «¡Feliz Navidad{" "}
                        {new Date().getFullYear()}!»
                      </span>
                    </button>

                    <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/70 bg-pine-950 px-5 py-2 text-xs font-bold tracking-wider text-gold-300 uppercase shadow-xs">
                      <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                      <span>
                        ¡Todos los sobres abiertos! Que disfruten sus regalos
                      </span>
                    </div>
                  </div>
                </div>

                {/* Bottom Festive Candy-Stripe Trim */}
                <div aria-hidden="true" className="flex h-2.5 w-full overflow-hidden">
                  {Array.from({ length: 18 }).map((_, idx) => {
                    const mod = idx % 4;
                    const bg =
                      mod === 0
                        ? "bg-crimson-600"
                        : mod === 1
                          ? "bg-cream-50"
                          : mod === 2
                            ? "bg-pine-800"
                            : "bg-cream-50";
                    return <span key={idx} className={`h-full flex-1 -skew-x-24 ${bg}`} />;
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Toggleable Side QR Panel */}
          {showQrPanel && (
            <div className="animate-editorial-scale mx-auto w-full max-w-xs lg:col-span-4">
              <QrCard code={event.code} darkFrame />
              <p className="mt-3 text-center text-xs text-cream-200/85">
                Todos los celulares que escaneen verán cada prenda y revelación
                al mismo tiempo que esta pantalla.
              </p>
            </div>
          )}
        </div>
      </main>

      {/* Grounded skyline with shakeable snowy pines planted directly in the snow line */}
      <div className="relative z-10 -mb-px w-full">
        <WinterPineSkyline
          className="pointer-events-none block h-16 w-full sm:h-24"
          bottomColor="#0C291F"
        />
        <div className="pointer-events-none absolute right-0 bottom-0 left-0 z-20 mx-auto hidden w-full max-w-6xl items-end justify-between px-6 sm:flex">
          <div className="pointer-events-auto translate-y-1">
            <InteractiveSnowyPine
              className="h-26 w-22"
              onTap={effectiveOrganizer ? () => void triggerTvSfx("pine", 0) : undefined}
            />
          </div>
          <div className="pointer-events-auto translate-y-1">
            <InteractiveSnowyPine
              className="h-26 w-22"
              onTap={effectiveOrganizer ? () => void triggerTvSfx("pine", 1) : undefined}
            />
          </div>
        </div>
      </div>

      {/* Bottom Dock: Organizer Controls OR TV Revealed Strip OR Guest Sync Indicator */}
      <footer className="relative z-20 border-t border-gold-500/40 bg-pine-950">
        <div
          className={`mx-auto px-4 py-4 sm:px-6 ${
            tvMode ? "max-w-[96vw]" : "max-w-6xl"
          }`}
        >
          {effectiveOrganizer && event.status !== "DRAFT" ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {displayPhase !== "LOBBY" && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("PREVIOUS")}
                    className="btn-letterpress inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/50 bg-pine-900 px-4 py-2.5 text-xs font-bold tracking-wider text-cream-100 uppercase hover:bg-pine-800 disabled:opacity-50"
                  >
                    <UiIcon name="arrowLeft" className="h-3.5 w-3.5" />
                    <span>Anterior</span>
                  </button>
                )}

                {displayPhase !== "LOBBY" && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("RESET_LOBBY")}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cream-50/20 bg-pine-950 px-4 py-2.5 text-xs font-bold tracking-wider text-cream-200 uppercase transition-colors hover:bg-pine-800 disabled:opacity-50"
                  >
                    <span>Portada</span>
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {displayPhase === "LOBBY" && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("START")}
                    className="btn-letterpress group inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-500 bg-crimson-600 px-7 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-50"
                  >
                    <span>Empezar revelación</span>
                    <UiIcon
                      name="arrowRight"
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </button>
                )}

                {displayPhase === "MYSTERY" && event.daresEnabled && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("REROLL_DARE")}
                    className="btn-letterpress inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/80 bg-pine-900 px-5 py-3 text-xs font-bold tracking-wider text-gold-300 uppercase hover:bg-pine-800 disabled:opacity-50"
                  >
                    <UiIcon name="shuffle" className="h-3.5 w-3.5" />
                    <span>Cambiar reto</span>
                  </button>
                )}

                {displayPhase === "MYSTERY" && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("REVEAL_CURRENT")}
                    className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-500 bg-crimson-600 px-7 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-50"
                  >
                    <ChristmasStar className="h-4 w-4 text-gold-300 animate-star-twinkle" />
                    <span>
                      {event.daresEnabled
                        ? "Reto cumplido · Revelar"
                        : "Romper sello y revelar"}
                    </span>
                  </button>
                )}

                {displayPhase === "COUNTDOWN" && (
                  <span className="rounded-full border border-gold-500 bg-pine-800 px-6 py-3 text-xs font-bold tracking-wider text-gold-300 uppercase">
                    Sincronizando apertura...
                  </span>
                )}

                {displayPhase === "REVEALED" && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("NEXT")}
                    className="btn-letterpress group inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-500 bg-gold-500 px-7 py-3 text-xs font-bold tracking-wider text-pine-950 uppercase hover:bg-gold-300 disabled:opacity-50"
                  >
                    <span>
                      {isLastStep ? "Ver resumen final" : "Siguiente sobre"}
                    </span>
                    <UiIcon
                      name="arrowRight"
                      className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                    />
                  </button>
                )}

                {displayPhase === "SUMMARY" && (
                  <button
                    type="button"
                    disabled={busyAction}
                    onClick={() => void sendRevealAction("START")}
                    className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-500 bg-pine-800 px-6 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-700 disabled:opacity-50"
                  >
                    <UiIcon name="refresh" className="h-3.5 w-3.5" />
                    <span>Repetir desde el sobre 1</span>
                  </button>
                )}
              </div>
            </div>
          ) : tvMode &&
            (displayPhase === "MYSTERY" ||
              displayPhase === "COUNTDOWN" ||
              displayPhase === "REVEALED") ? (
            <div className="flex flex-col items-center gap-2.5 sm:flex-row sm:justify-between">
              <div className="flex shrink-0 items-center gap-2 text-xs font-extrabold tracking-[0.16em] text-gold-300 uppercase">
                <ChristmasStar className="h-3.5 w-3.5 text-gold-300" />
                <span>
                  Ya revelados ({revealedPairs.length}/{event.totalParticipants})
                </span>
              </div>
              {revealedPairs.length === 0 ? (
                <p className="text-xs text-cream-200/75">
                  Esperando la primera revelación desde el panel del anfitrión...
                </p>
              ) : (
                <div className="flex w-full gap-2 overflow-x-auto pb-1 sm:w-auto sm:max-w-[75%] sm:pb-0">
                  {revealedPairs.map((pair) => (
                    <span
                      key={pair.revealOrder}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-gold-500/60 bg-pine-900 px-3.5 py-1.5 text-xs font-bold text-cream-50"
                    >
                      <span className="text-gold-300">{pair.giverName}</span>
                      <span className="text-cream-200/60">→</span>
                      <span className="text-cream-50">{pair.receiverName}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-center gap-3 text-center text-xs text-cream-200/85">
              <UiIcon name="phone" className="h-3.5 w-3.5 text-gold-300" />
              <span>
                Pantalla sincronizada en vivo · Los sobres y prendas aparecen al
                instante en todos los dispositivos.
              </span>
            </div>
          )}
        </div>
      </footer>

      {/* Shared Christmas Photo Album & HD Video Recap Studio */}
      {showPhotosModal && (
        <PhotoRecapStudio
          code={event.code}
          eventTitle={event.title}
          isOrganizer={effectiveOrganizer}
          onClose={() => setShowPhotosModal(false)}
          onPhotoCountChange={setPhotoCount}
        />
      )}

      {/* Native TV Projection / Cast Modal */}
      {tvModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="tv-projection-title"
          className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-pine-950/85 px-4"
        >
          <div className="animate-modal-panel w-full max-w-md rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-ink-900 shadow-2xl">
            <div className="rounded-[1.5rem] border border-gold-500/80 px-6 py-7">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-pine-900 px-3 py-0.5 text-[10px] font-extrabold tracking-wider text-gold-300 uppercase">
                    <UiIcon name="screen" className="h-3 w-3" />
                    <span>Modo TV · Sincronizado</span>
                  </span>
                  <h3
                    id="tv-projection-title"
                    className="mt-2 font-display text-2xl font-bold text-pine-900"
                  >
                    Proyectar en TV
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setTvModalOpen(false)}
                  aria-label="Cerrar"
                  className="cursor-pointer rounded-full p-1.5 text-ink-600 hover:bg-cream-200 hover:text-crimson-600"
                >
                  <UiIcon name="close" className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-2 text-xs leading-relaxed text-ink-600">
                La vista de TV muestra los sobres y el historial{" "}
                <strong>Ya revelados</strong> sin botones de control. Tu compu o
                celular siguen siendo el mando para confirmar cada reto.
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={handleOpenTvWindow}
                  className="btn-letterpress flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-5 py-3.5 text-xs font-extrabold tracking-wider text-cream-50 uppercase hover:bg-crimson-500"
                >
                  <UiIcon name="arrowRight" className="h-4 w-4 text-gold-300" />
                  <span>Ventana limpia para TV (HDMI / 2da pantalla)</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleNativeCast()}
                  className="btn-letterpress flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-pine-900 bg-pine-900 px-5 py-3.5 text-xs font-extrabold tracking-wider text-cream-50 uppercase hover:bg-pine-800"
                >
                  <UiIcon name="screen" className="h-4 w-4" />
                  <span>Transmitir a TV / Chromecast</span>
                </button>

                <p className="rounded-xl border border-gold-500/60 bg-gold-100/70 px-3 py-2 text-[11px] leading-snug text-ink-900">
                  Tip Chromecast: si el video se abre solo en pantalla grande o
                  falla, desactiva «Optimizar videos en pantalla completa» en el
                  menú de Transmitir de Chrome o usa HDMI.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    handleToggleFullscreen();
                    setTvModalOpen(false);
                  }}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gold-500 bg-gold-100 px-5 py-3 text-xs font-bold tracking-wider text-pine-900 uppercase transition-colors hover:bg-gold-200"
                >
                  <UiIcon name="fullscreen" className="h-4 w-4" />
                  <span>Pantalla completa en esta pantalla</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleCopyTvLink()}
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-cream-300 bg-cream-100 px-5 py-3 text-xs font-bold tracking-wider text-ink-900 uppercase transition-colors hover:bg-cream-200"
                >
                  <UiIcon
                    name={tvLinkCopied ? "check" : "copy"}
                    className="h-4 w-4 text-pine-900"
                  />
                  <span>
                    {tvLinkCopied ? "Enlace copiado" : "Copiar enlace de TV"}
                  </span>
                </button>
              </div>

              {castError && (
                <p className="mt-4 rounded-xl border border-gold-500/70 bg-gold-100/70 px-3.5 py-2.5 text-xs leading-relaxed text-pine-900">
                  {castError}
                </p>
              )}

              <p className="mt-4 text-center font-mono text-[11px] text-ink-600">
                /sala/{event.code}/tv
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Organizer Remote Control PIN Modal */}
      {pinModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-pine-950/85 px-4"
        >
          <div className="animate-modal-panel w-full max-w-sm rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-ink-900 shadow-2xl">
            <div className="rounded-[1.5rem] border border-gold-500/80 px-6 py-7">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-bold text-pine-900">
                  Control de organizador
                </h3>
                <button
                  type="button"
                  onClick={() => setPinModalOpen(false)}
                  aria-label="Cerrar"
                  className="cursor-pointer rounded-full p-1.5 text-ink-600 hover:bg-cream-200 hover:text-crimson-600"
                >
                  <UiIcon name="close" className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-2 text-xs text-ink-600">
                Ingresa tu clave para revelar los sobres y cambiar prendas desde
                este dispositivo.
              </p>

              <form onSubmit={handleUnlockOrganizer} className="mt-4 space-y-3">
                <input
                  type="password"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Clave del organizador"
                  className="input-editorial w-full rounded-xl border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-sm text-ink-900 focus:border-pine-800 focus:outline-none"
                />
                {pinError && (
                  <p className="text-xs font-medium text-crimson-600">
                    {pinError}
                  </p>
                )}
                <button
                  type="submit"
                  className="btn-letterpress w-full cursor-pointer rounded-full border border-crimson-700 bg-crimson-600 px-4 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500"
                >
                  Activar controles
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

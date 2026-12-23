"use client";

import React, { useState } from "react";
import {
  DARE_CATEGORY_LABELS,
  type DareCategory,
} from "@/lib/domain/dares";
import { findVideoChallengeByDareText } from "@/lib/domain/dare-media";
import {
  extractDareDurationSeconds,
  findKaraokeSongByDareText,
} from "@/lib/domain/karaoke";
import type { DareMediaState } from "@/lib/domain/types";
import { DareVideoPlayer } from "./dare-video-player";
import {
  KaraokeDarePlayer,
  TimedDareStopwatch,
} from "./karaoke-player";
import {
  ChristmasStar,
  ChristmasTreeCrest,
  GiftBoxIllustration,
  HolidayBells,
  HollySprig,
  UiIcon,
  WaxSealStamp,
} from "./ornaments";

interface RevealEnvelopeProps {
  stepNumber: number;
  totalSteps: number;
  receiverName: string;
  giverName: string | null;
  dare: {
    category: DareCategory;
    text: string;
  } | null;
  phase: "MYSTERY" | "COUNTDOWN" | "REVEALED";
  countdownSecondsLeft: number | null;
  isOrganizer?: boolean;
  tvMode?: boolean;
  dareStartedAt?: string | null;
  mediaState?: DareMediaState | null;
  busy?: boolean;
  onRevealClick?: () => void;
  onRerollDare?: () => void;
  onStartTvMedia?: () => void;
  onStopTvMedia?: () => void;
  onSyncMedia?: (next: {
    playing: boolean;
    positionSec: number;
    captions: boolean;
  }) => void;
}

const COUNTDOWN_TOTAL_SECONDS = 2.0;
const RING_RADIUS = 58;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

/** Perforated North Pole Holiday Postage Stamp + Wavy Postmark Cancellation (100% flat SVG) */
function NorthPolePostageStamp({ stepNumber, totalSteps }: { stepNumber: number; totalSteps: number }) {
  return (
    <div className="inline-flex items-center gap-2 select-none" aria-hidden="true">
      {/* Wavy Postmark Cancellation Stamp */}
      <svg viewBox="0 0 132 54" fill="none" className="hidden h-11 w-28 opacity-75 sm:block">
        <circle cx="27" cy="27" r="22" stroke="#9F1B2F" strokeWidth="1.4" strokeDasharray="3 2" />
        <circle cx="27" cy="27" r="17" stroke="#9F1B2F" strokeWidth="1" />
        <text
          x="27"
          y="24"
          textAnchor="middle"
          fill="#9F1B2F"
          fontSize="6.5"
          fontWeight="800"
          letterSpacing="1.2"
        >
          POLO NORTE
        </text>
        <text
          x="27"
          y="34"
          textAnchor="middle"
          fill="#9F1B2F"
          fontSize="7"
          fontWeight="800"
          letterSpacing="1"
        >
          24 DIC
        </text>
        <path
          d="M54 16 Q66 11, 78 16 T102 16 T128 16"
          stroke="#9F1B2F"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M54 27 Q66 22, 78 27 T102 27 T128 27"
          stroke="#9F1B2F"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path
          d="M54 38 Q66 33, 78 38 T102 38 T128 38"
          stroke="#9F1B2F"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      </svg>

      {/* Perforated Holiday Postage Stamp */}
      <div className="relative rounded-md border-2 border-dashed border-gold-600/60 bg-cream-50 p-1.5 shadow-xs">
        <div className="flex flex-col items-center justify-center rounded-xs bg-pine-900 px-3 py-1.5 text-center">
          <ChristmasTreeCrest className="h-6 w-6" />
          <span className="mt-0.5 text-[9px] font-extrabold tracking-widest text-gold-300 uppercase">
            {stepNumber}/{totalSteps}
          </span>
        </div>
      </div>
    </div>
  );
}

/** Festive flat Par-Avion / Holiday Candy-Stripe Airmail Trim Bar */
function AirmailStripeBar() {
  const segments = Array.from({ length: 16 });
  return (
    <div
      aria-hidden="true"
      className="flex h-2.5 w-full overflow-hidden"
    >
      {segments.map((_, idx) => {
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
  );
}

export function RevealEnvelope({
  stepNumber,
  totalSteps,
  receiverName,
  giverName,
  dare,
  phase,
  countdownSecondsLeft,
  isOrganizer = false,
  tvMode = false,
  dareStartedAt = null,
  mediaState = null,
  busy = false,
  onRevealClick,
  onRerollDare,
  onStartTvMedia,
  onStopTvMedia,
  onSyncMedia,
}: RevealEnvelopeProps) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const isRevealed = phase === "REVEALED" && Boolean(giverName);
  const isCountdown = phase === "COUNTDOWN";

  function handlePointerMove(e: React.MouseEvent<HTMLElement>) {
    if (isCountdown) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-y * 3.2).toFixed(2)),
      ry: Number((x * 4.2).toFixed(2)),
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0 });
  }

  const tiltStyle: React.CSSProperties = isCountdown
    ? {}
    : {
        transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: "transform 0.24s cubic-bezier(0.16, 1, 0.3, 1)",
      };

  /* ==============================================================
     PHASE 3: OPENED ENVELOPE WITH TALL LETTER RISING OUT
     True physical origami geometry:
     - The Letter rises tall into open space at the top (no roof peak above it!)
     - Front pocket & open back flap share the EXACT hinge corners at h-36 / sm:h-40
     - Crimson inner lining peeks naturally inside the V-mouth behind the letter
     ============================================================== */
  if (isRevealed) {
    return (
      <div
        key={`revealed-${stepNumber}`}
        className="perspective-stage relative mx-auto w-full max-w-2xl"
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
      >
        <div style={tiltStyle} className="relative">
          {/* LAYER 1 (BACK): Open Flap hinged at the exact top corners of the pocket */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex flex-col"
          >
            {/* Open triangular flap angling up behind the middle of the letter */}
            <svg
              viewBox="0 0 800 130"
              preserveAspectRatio="none"
              className="-mb-px block h-24 w-full sm:h-28"
            >
              <path
                d="M 0,130 L 372,8 Q 400,0 428,8 L 800,130 Z"
                fill="#EDE3D0"
                stroke="#DFA938"
                strokeWidth="3"
              />
              <path
                d="M 28,130 L 378,20 Q 400,12 422,20 L 772,130 Z"
                fill="#9F1B2F"
              />
            </svg>

            {/* Crimson inner envelope back matching exact pocket height */}
            <div className="h-36 w-full rounded-b-3xl border-x-2 border-b-2 border-gold-500 bg-crimson-700 sm:h-40" />
          </div>

          {/* LAYER 2 (MIDDLE): Tall Holiday Letter Rising High Above the Envelope! */}
          <article className="animate-letter-emerge relative z-10 mx-auto w-[86%] rounded-t-3xl border-2 border-gold-500 bg-cream-50 px-5 pt-6 pb-28 text-center shadow-2xl sm:w-[85%] sm:px-9 sm:pt-8 sm:pb-32">
            <div className="rounded-2xl border border-dashed border-gold-500/80 bg-cream-50 px-4 py-5 sm:px-7 sm:py-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-200 pb-3.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-600 px-3.5 py-1 text-[10px] font-extrabold tracking-wider text-cream-50 uppercase">
                  <ChristmasStar className="h-3 w-3 text-gold-300 animate-star-twinkle" />
                  <span>Secreto Revelado</span>
                </span>
                <span className="rounded-full bg-gold-100 px-3 py-1 text-[10px] font-extrabold tracking-wider text-gold-600 uppercase">
                  Sobre {stepNumber} de {totalSteps}
                </span>
              </div>

              <p className="animate-editorial-up delay-75 font-script mt-4 text-3xl text-crimson-600 sm:text-4xl">
                ¡Sorpresa de Nochebuena!
              </p>
              <p className="animate-editorial-up delay-150 mt-0.5 text-[11px] font-bold tracking-[0.18em] text-ink-600 uppercase">
                Quien preparó el regalo fue
              </p>

              <h2 className="animate-curtain-reveal delay-225 mt-1.5 pb-1 font-display text-4xl leading-[1.14] font-extrabold tracking-tight text-pine-900 sm:text-5xl">
                {giverName}
              </h2>

              <div className="my-3.5 flex items-center justify-center gap-3">
                <span className="animate-rule-draw delay-300 h-0.5 w-12 rounded-full bg-gold-500 sm:w-16" />
                <HollySprig className="h-6 w-16" />
                <span className="animate-rule-draw delay-300 h-0.5 w-12 rounded-full bg-gold-500 sm:w-16" />
              </div>

              <div className="animate-editorial-scale delay-400 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border-2 border-gold-500 bg-gold-100 px-6 py-2">
                <GiftBoxIllustration className="h-6 w-6" />
                <span className="text-[11px] font-bold tracking-wider text-gold-600 uppercase">
                  Le regaló a
                </span>
                <span className="font-display text-xl font-extrabold text-crimson-600 sm:text-2xl">
                  {receiverName}
                </span>
              </div>
            </div>
          </article>

          {/* LAYER 3 (FRONT POCKET): Exact h-36 / sm:h-40 Envelope Pocket Holding the Letter */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-20 -mt-24 flex h-36 flex-col justify-end overflow-hidden rounded-b-3xl border-x-2 border-b-2 border-gold-500 shadow-xl sm:-mt-28 sm:h-40"
          >
            <svg
              viewBox="0 0 800 150"
              preserveAspectRatio="none"
              className="block w-full flex-1"
            >
              {/* Left Diagonal Side Flap (from top-left hinge corner 0,0) */}
              <polygon
                points="0,0 400,92 0,150"
                fill="#F3EADF"
                stroke="#DCCDB4"
                strokeWidth="1.6"
              />
              {/* Right Diagonal Side Flap (from top-right hinge corner 800,0) */}
              <polygon
                points="800,0 400,92 800,150"
                fill="#EFE4D2"
                stroke="#DCCDB4"
                strokeWidth="1.6"
              />
              {/* Bottom Overlapping V-Flap */}
              <path
                d="M 0,150 L 368,68 Q 400,58 432,68 L 800,150 Z"
                fill="#FAF4E8"
                stroke="#DFA938"
                strokeWidth="2.2"
              />
            </svg>

            {/* Wax Seal Medallion Resting Naturally on the Pocket V-Intersection */}
            <div className="absolute top-[42%] left-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full border border-gold-500 bg-pine-900 px-4 py-1 text-[10px] font-extrabold tracking-[0.18em] text-gold-300 uppercase shadow-sm">
              <ChristmasStar className="h-3 w-3 text-gold-300" />
              <span>Correo del Polo Norte</span>
              <ChristmasStar className="h-3 w-3 text-gold-300" />
            </div>

            <AirmailStripeBar />
          </div>
        </div>
      </div>
    );
  }

  /* ==============================================================
     PHASE 1A: PROTAGONIST TURN + DARE / KARAOKE STAGE (MYSTERY WITH DARE)
     Crystal-clear narrative before opening the envelope:
     "Es el turno de saber quién es el amigo invisible de [Nombre],
      para esto debe cumplir el siguiente reto"
     + Interactive 30s Karaoke player (with synchronized lyrics) or stopwatch
     + Host-only "Reto cumplido — Revelar sobre" button
     ============================================================== */
  if (phase === "MYSTERY" && dare) {
    const videoChallenge = findVideoChallengeByDareText(dare.text);
    const karaokeSong = videoChallenge
      ? null
      : findKaraokeSongByDareText(dare.text);
    const timedSeconds =
      videoChallenge || karaokeSong
        ? null
        : extractDareDurationSeconds(dare.text);

    // Dedicated 16:9 widescreen TV layout so turn + dare + YouTube video fit big on a living-room TV with zero scroll
    if (tvMode && (videoChallenge || karaokeSong)) {
      return (
        <div
          key={`dare-stage-tv-${stepNumber}`}
          className="animate-editorial-scale relative mx-auto w-full max-w-[94vw] xl:max-w-[1680px]"
        >
          <article className="overflow-hidden rounded-3xl border-2 border-gold-500 bg-cream-50 text-ink-900 shadow-2xl">
            <AirmailStripeBar />

            <div className="grid grid-cols-1 items-center gap-6 px-6 py-5 sm:px-8 sm:py-6 lg:grid-cols-12">
              {/* Left Column: Turn + Receiver + Challenge */}
              <div className="text-left lg:col-span-5 xl:col-span-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/80 bg-cream-100 px-3.5 py-1">
                    <span className="h-2.5 w-2.5 rounded-full bg-crimson-600" />
                    <span className="text-xs font-extrabold tracking-wider text-pine-900 uppercase">
                      Sobre {stepNumber} de {totalSteps}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-crimson-600 px-3 py-1 text-[11px] font-extrabold tracking-wider text-cream-50 uppercase">
                    <ChristmasStar className="h-3 w-3 text-gold-300" />
                    <span>{DARE_CATEGORY_LABELS[dare.category]}</span>
                  </span>
                </div>

                <p className="mt-4 text-sm font-bold tracking-wide text-crimson-600 xl:text-base">
                  Es el turno de saber quién es el amigo invisible de
                </p>
                <h2 className="animate-curtain-reveal mt-1 pb-1 font-display text-5xl leading-[1.06] font-extrabold tracking-tight text-pine-900 xl:text-6xl">
                  {receiverName}
                </h2>
                <p className="mt-1.5 text-sm font-medium text-ink-600 xl:text-base">
                  Para abrir el sobre,{" "}
                  <strong className="font-bold text-pine-900">
                    {receiverName}
                  </strong>{" "}
                  debe cumplir:
                </p>

                <div className="mt-4 rounded-2xl border-2 border-gold-500 bg-pine-950 p-5 text-cream-50 shadow-md">
                  <div className="flex items-center gap-2">
                    <HolidayBells className="h-6 w-6 shrink-0" />
                    <span className="text-xs font-extrabold tracking-[0.16em] text-gold-300 uppercase">
                      Reto en vivo
                    </span>
                  </div>
                  <p className="mt-2.5 font-display text-xl leading-snug font-bold text-cream-50 xl:text-2xl">
                    “{dare.text}”
                  </p>
                </div>

                <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-pine-800/20 bg-pine-100 px-4 py-2 text-xs font-bold text-pine-900 xl:text-sm">
                  <ChristmasStar className="h-3.5 w-3.5 text-crimson-600 animate-star-twinkle" />
                  <span>
                    {dareStartedAt
                      ? "¡Video y reloj en marcha! Cumple el reto"
                      : "Cuando cumpla el reto, el anfitrión revelará el sobre"}
                  </span>
                </div>
              </div>

              {/* Right Column: Large Embedded YouTube Video / Karaoke Player */}
              <div className="lg:col-span-7 xl:col-span-8">
                {videoChallenge && (
                  <DareVideoPlayer
                    key={videoChallenge.id}
                    challenge={videoChallenge}
                    compact
                    tvMode
                    dareStartedAt={dareStartedAt}
                    mediaState={mediaState}
                  />
                )}
                {karaokeSong && (
                  <KaraokeDarePlayer key={karaokeSong.id} song={karaokeSong} />
                )}
              </div>
            </div>

            <AirmailStripeBar />
          </article>
        </div>
      );
    }

    return (
      <div
        key={`dare-stage-${stepNumber}`}
        className={`animate-editorial-scale relative mx-auto w-full ${
          tvMode ? "max-w-5xl" : "max-w-3xl"
        }`}
      >
        <article className="overflow-hidden rounded-3xl border-2 border-gold-500 bg-cream-50 text-ink-900 shadow-2xl">
          <AirmailStripeBar />

          <div className="px-5 pt-5 pb-6 sm:px-9 sm:pt-6 sm:pb-8">
            {/* Top Row: Turn Badge + North Pole Stamp */}
            <div className="flex items-start justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/80 bg-cream-100 px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-crimson-600" />
                <span className="text-[11px] font-extrabold tracking-wider text-pine-900 uppercase">
                  Sobre {stepNumber} de {totalSteps}
                </span>
              </div>

              <NorthPolePostageStamp
                stepNumber={stepNumber}
                totalSteps={totalSteps}
              />
            </div>

            {/* Clear Turn Headline */}
            <div className="mt-3 text-center">
              <p className="text-sm font-bold tracking-wide text-crimson-600 sm:text-base">
                Es el turno de saber quién es el amigo invisible de
              </p>
              <h2 className="animate-curtain-reveal mt-1 pb-1 font-display text-4xl leading-[1.1] font-extrabold tracking-tight text-pine-900 sm:text-5xl">
                {receiverName}
              </h2>
              <p className="mt-1.5 text-sm font-medium text-ink-600 sm:text-base">
                Para abrir el sobre,{" "}
                <strong className="font-bold text-pine-900">
                  {receiverName}
                </strong>{" "}
                debe cumplir el siguiente reto:
              </p>
            </div>

            {/* Protagonist Challenge / Karaoke Box */}
            <div
              key={dare.text}
              className="animate-dare-flip mt-5 rounded-2xl border-2 border-gold-500 bg-pine-950 p-2 text-cream-50 shadow-xl"
            >
              <div className="rounded-xl border border-dashed border-gold-500/70 px-4 py-5 sm:px-6 sm:py-6">
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-gold-500/50 bg-pine-900">
                      <HolidayBells className="h-6 w-6" />
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-600 px-3 py-1 text-[11px] font-extrabold tracking-wider text-cream-50 uppercase">
                      <ChristmasStar className="h-3 w-3 text-gold-300" />
                      <span>Reto · {DARE_CATEGORY_LABELS[dare.category]}</span>
                    </span>
                  </div>

                  {isOrganizer && onRerollDare && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={onRerollDare}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/80 bg-pine-900 px-3.5 py-1.5 text-[11px] font-bold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-800 disabled:opacity-50"
                    >
                      <UiIcon name="shuffle" className="h-3.5 w-3.5" />
                      <span>Cambiar reto</span>
                    </button>
                  )}
                </div>

                <p className="mt-4 font-display text-xl leading-snug font-bold text-cream-50 sm:text-2xl">
                  “{dare.text}”
                </p>

                {videoChallenge && (
                  <DareVideoPlayer
                    key={videoChallenge.id}
                    challenge={videoChallenge}
                    tvMode={tvMode}
                    dareStartedAt={dareStartedAt}
                    mediaState={mediaState}
                    isOrganizer={isOrganizer}
                    busy={busy}
                    onSyncMedia={onSyncMedia}
                  />
                )}

                {karaokeSong && (
                  <KaraokeDarePlayer key={karaokeSong.id} song={karaokeSong} />
                )}

                {timedSeconds !== null && (
                  <>
                    {isOrganizer && !tvMode && onStartTvMedia && onStopTvMedia && (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {dareStartedAt ? (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={onStopTvMedia}
                            className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-500 bg-pine-900 px-4 py-2 text-xs font-extrabold tracking-wider text-gold-300 uppercase hover:bg-pine-800 disabled:opacity-50"
                          >
                            <UiIcon name="pause" className="h-3.5 w-3.5" />
                            <span>Detener reloj en TV</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={onStartTvMedia}
                            className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-gold-300 bg-gold-500 px-5 py-2 text-xs font-extrabold tracking-wider text-pine-950 uppercase hover:bg-gold-300 disabled:opacity-50"
                          >
                            <UiIcon name="play" className="h-3.5 w-3.5" />
                            <span>Iniciar reloj en TV</span>
                          </button>
                        )}
                      </div>
                    )}
                    <TimedDareStopwatch
                      key={`${dare.text}-${dareStartedAt ?? "idle"}`}
                      seconds={timedSeconds}
                      syncedStartedAt={dareStartedAt}
                      tvMode={tvMode}
                    />
                  </>
                )}
              </div>
            </div>

            {/* Host Confirmation Button OR Public Wait Pill */}
            <div className="mt-6 flex flex-col items-center justify-center gap-2.5 text-center">
              {isOrganizer && onRevealClick ? (
                <>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onRevealClick}
                    className="btn-letterpress inline-flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-crimson-700 bg-crimson-600 px-8 py-4 text-sm font-extrabold tracking-wider text-cream-50 uppercase shadow-lg transition-transform hover:bg-crimson-500 active:scale-95 disabled:opacity-50"
                  >
                    <UiIcon name="check" className="h-4 w-4 text-gold-300" />
                    <span>Reto cumplido · Revelar sobre</span>
                  </button>
                  <p className="text-xs font-medium text-ink-600">
                    Cuando {receiverName} complete el reto, toca el botón para
                    abrir el sobre en todas las pantallas.
                  </p>
                </>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-full border border-pine-800/20 bg-pine-100 px-5 py-2.5 text-xs font-bold text-pine-900 sm:text-sm">
                  <ChristmasStar className="h-3.5 w-3.5 text-crimson-600 animate-star-twinkle" />
                  <span>
                    Cuando {receiverName} cumpla el reto, el anfitrión revelará
                    el sobre en vivo
                  </span>
                </div>
              )}
            </div>
          </div>

          <AirmailStripeBar />
        </article>
      </div>
    );
  }

  /* ==============================================================
     PHASE 1B & 2: AUTHENTIC SEALED CHRISTMAS ENVELOPE (NO-DARE MYSTERY / COUNTDOWN)
     Real tactile envelope silhouette:
     - Par-Avion holiday airmail top & bottom stripes
     - Overlapping folded top V-flap locked by the Crimson Wax Seal
     - North Pole Postage Stamp & Postmark
     - Recipient Calligraphy Address
     ============================================================== */
  const clampedRatio =
    isCountdown && countdownSecondsLeft !== null
      ? Math.max(0, Math.min(1, countdownSecondsLeft / COUNTDOWN_TOTAL_SECONDS))
      : 1;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - clampedRatio);
  const wholeSeconds =
    isCountdown && countdownSecondsLeft !== null
      ? Math.max(1, Math.ceil(countdownSecondsLeft))
      : null;

  return (
    <div
      key={`sealed-${stepNumber}`}
      className="perspective-stage relative mx-auto w-full max-w-3xl"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      <div style={tiltStyle}>
        {/* Main Physical Sealed Envelope */}
        <article
          className={`relative overflow-hidden rounded-3xl border-2 border-gold-500 bg-cream-100 shadow-2xl ${
            isCountdown ? "animate-envelope-suspense" : ""
          }`}
        >
          {/* Top Holiday Airmail Trim */}
          <AirmailStripeBar />

          {/* Diagonal Side Fold Creases on Envelope Body (Subtle Paper Craftsmanship) */}
          <svg
            viewBox="0 0 800 420"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {/* Left & right subtle side flaps */}
            <polygon points="0,10 210,210 0,410" fill="#EFE5D4" opacity="0.65" />
            <polygon points="800,10 590,210 800,410" fill="#EFE5D4" opacity="0.65" />
            {/* Bottom fold crease */}
            <path
              d="M 0,420 L 360,255 Q 400,240 440,255 L 800,420 Z"
              fill="#F7F1E5"
              stroke="#E2D4BC"
              strokeWidth="1.5"
            />
            {/* Top Overlapping Sealed Triangular Flap! */}
            <path
              d="M 0,8 L 800,8 L 434,158 Q 400,172 366,158 Z"
              fill="#FFFDF8"
              stroke="#DFA938"
              strokeWidth="2.2"
            />
          </svg>

          {/* Envelope Content */}
          <div className="relative z-10 px-5 pt-4 pb-6 sm:px-9 sm:pt-5 sm:pb-8">
            {/* Top Row on the Flap Corners: Post Office Label + Perforated Stamp */}
            <div className="flex items-start justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-gold-500/70 bg-cream-50 px-3.5 py-1 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-crimson-600" />
                <span className="text-[11px] font-extrabold tracking-wider text-pine-900 uppercase">
                  Sobre {stepNumber} de {totalSteps}
                </span>
              </div>

              <NorthPolePostageStamp
                stepNumber={stepNumber}
                totalSteps={totalSteps}
              />
            </div>

            {/* Wax Seal Locking the Exact Tip of the Envelope Flap */}
            <div className="mt-2 flex flex-col items-center justify-center sm:mt-3">
              <div className="relative flex h-28 w-28 items-center justify-center sm:h-32 sm:w-32">
                {isCountdown && (
                  <svg
                    viewBox="0 0 132 132"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                  >
                    <circle
                      cx="66"
                      cy="66"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="#E2D4BC"
                      strokeWidth="4.5"
                    />
                    <circle
                      cx="66"
                      cy="66"
                      r={RING_RADIUS}
                      fill="none"
                      stroke="#C4253B"
                      strokeWidth="5"
                      strokeDasharray={RING_CIRCUMFERENCE}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                )}

                {isOrganizer && !isCountdown && onRevealClick ? (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onRevealClick}
                    title="Toca el sello de lacre para abrir el sobre"
                    aria-label="Romper sello de lacre y abrir sobre"
                    className="group cursor-pointer rounded-full bg-transparent p-0 drop-shadow-md transition-transform duration-200 hover:scale-110 active:scale-95 disabled:opacity-50"
                  >
                    <WaxSealStamp className="h-24 w-24 sm:h-26 sm:w-26" label="ABRIR" />
                  </button>
                ) : (
                  <div
                    className={`drop-shadow-md ${
                      isCountdown ? "animate-seal-heartbeat" : "animate-envelope-float"
                    }`}
                  >
                    <WaxSealStamp
                      className="h-24 w-24 sm:h-26 sm:w-26"
                      label={wholeSeconds !== null ? `${wholeSeconds}` : "25 DIC"}
                    />
                  </div>
                )}
              </div>

              {isCountdown && (
                <div className="mt-2 inline-flex items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-5 py-1.5 text-xs font-extrabold tracking-wider text-cream-50 uppercase shadow-sm">
                  <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                  <span>
                    Abriendo sobre en todos los dispositivos
                    {wholeSeconds !== null ? ` · ${wholeSeconds}` : "..."}
                  </span>
                </div>
              )}
            </div>

            {/* Recipient Address Plaque on the Front of the Envelope */}
            <div className="mx-auto mt-3 max-w-lg rounded-2xl border border-gold-500/70 bg-cream-50/95 px-6 py-4 text-center shadow-sm">
              <p className="font-script text-2xl text-crimson-600 sm:text-3xl">
                ¿Quién le hizo su regalo a...
              </p>
              <h2 className="animate-curtain-reveal mt-0.5 pb-1 font-display text-4xl leading-[1.12] font-extrabold tracking-tight text-pine-900 sm:text-5xl">
                {receiverName}?
              </h2>
              {!isCountdown && (
                <p className="mt-1 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
                  {isOrganizer
                    ? "Toca el sello rojo para abrir el sobre"
                    : "Mira la pantalla · El sobre se abrirá aquí en vivo"}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Holiday Airmail Trim */}
          <AirmailStripeBar />
        </article>
      </div>
    </div>
  );
}

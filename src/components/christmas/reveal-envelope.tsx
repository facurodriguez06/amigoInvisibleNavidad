"use client";

import React, { useState } from "react";
import {
  DARE_CATEGORY_LABELS,
  type DareCategory,
} from "@/lib/domain/dares";
import {
  CandyCaneBow,
  ChristmasStar,
  ChristmasWreath,
  GiftBoxIllustration,
  HolidayBells,
  HollySprig,
  PineCornerOrnament,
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
  busy?: boolean;
  onRevealClick?: () => void;
  onRerollDare?: () => void;
}

const COUNTDOWN_TOTAL_SECONDS = 2.0;
const RING_RADIUS = 62;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

export function RevealEnvelope({
  stepNumber,
  totalSteps,
  receiverName,
  giverName,
  dare,
  phase,
  countdownSecondsLeft,
  isOrganizer = false,
  busy = false,
  onRevealClick,
  onRerollDare,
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
      rx: Number((-y * 3.5).toFixed(2)),
      ry: Number((x * 4.5).toFixed(2)),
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

  /* ================================
     PHASE 3: CELEBRATORY REVEAL CARD
     ================================ */
  if (isRevealed) {
    return (
      <div
        key={`revealed-${stepNumber}`}
        className="perspective-stage relative mx-auto w-full max-w-4xl"
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
      >
        <div style={tiltStyle}>
          {/* Opened Envelope Top Flap Accent */}
          <div
            aria-hidden="true"
            className="relative mx-auto h-6 w-[88%] overflow-visible rounded-t-3xl border-x border-t border-gold-500 bg-pine-950"
          >
            <svg
              viewBox="0 0 600 84"
              preserveAspectRatio="none"
              className="animate-flap-unfold pointer-events-none absolute top-0 left-0 h-16 w-full"
            >
              <polygon
                points="0,0 600,0 300,82"
                fill="#1D5340"
                stroke="#DFA938"
                strokeWidth="1.6"
              />
            </svg>
          </div>

          <article className="animate-letter-emerge relative z-10 rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 shadow-2xl">
            <div className="relative overflow-hidden rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-6 py-8 text-center sm:px-12 sm:py-10">
              <PineCornerOrnament className="pointer-events-none absolute top-3 left-3 h-12 w-12" />
              <PineCornerOrnament className="pointer-events-none absolute top-3 right-3 h-12 w-12 -scale-x-100" />
              <PineCornerOrnament className="pointer-events-none absolute bottom-3 left-3 h-12 w-12 -scale-y-100" />
              <PineCornerOrnament className="pointer-events-none absolute bottom-3 right-3 h-12 w-12 -scale-x-100 -scale-y-100" />

              {/* Top Festive Ribbon Header */}
              <div className="flex flex-wrap items-center justify-center gap-3">
                <div className="animate-editorial-scale inline-flex items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-5 py-1.5 text-xs font-bold tracking-wider text-cream-50 uppercase shadow-sm">
                  <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                  <span>Secreto Revelado</span>
                  <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                </div>
                <span className="rounded-full bg-gold-100 px-3.5 py-1.5 text-xs font-bold tracking-wider text-gold-600 uppercase">
                  Sobre {stepNumber} de {totalSteps}
                </span>
              </div>

              {/* Wide Showcase Row */}
              <div className="mt-7 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
                <div className="hidden justify-center md:col-span-2 md:flex">
                  <ChristmasWreath className="h-20 w-20" />
                </div>

                <div className="md:col-span-8">
                  <p className="animate-editorial-up delay-75 font-script text-3xl text-crimson-600 sm:text-4xl">
                    ¡Sorpresa de Navidad!
                  </p>
                  <p className="animate-editorial-up delay-150 mt-1 text-sm font-semibold tracking-wider text-ink-600 uppercase">
                    Quien preparó el regalo fue
                  </p>
                  <h2 className="animate-curtain-reveal delay-225 mt-2 pb-1 font-display text-5xl leading-[1.15] font-extrabold tracking-tight text-pine-900 sm:text-6xl">
                    {giverName}
                  </h2>

                  <div className="my-5 flex items-center justify-center gap-4">
                    <span className="animate-rule-draw delay-300 h-0.5 w-16 rounded-full bg-gold-500 sm:w-24" />
                    <div className="animate-editorial-scale delay-300">
                      <HollySprig className="h-8 w-20" />
                    </div>
                    <span className="animate-rule-draw delay-300 h-0.5 w-16 rounded-full bg-gold-500 sm:w-24" />
                  </div>

                  <div className="animate-editorial-scale delay-400 inline-flex flex-wrap items-center justify-center gap-3 rounded-full border-2 border-gold-500 bg-gold-100 px-8 py-3">
                    <span className="text-xs font-bold tracking-wider text-gold-600 uppercase">
                      Le regaló a
                    </span>
                    <span className="font-display text-2xl font-extrabold text-crimson-600 sm:text-3xl">
                      {receiverName}
                    </span>
                  </div>
                </div>

                <div className="hidden justify-center md:col-span-2 md:flex">
                  <GiftBoxIllustration className="h-20 w-20" />
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

  /* ================================
     PHASE 1 & 2: MYSTERY & COUNTDOWN
     ================================ */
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
      className="perspective-stage relative mx-auto w-full max-w-4xl"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      <div style={tiltStyle}>
        <article
          className={`relative rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 shadow-2xl ${
            isCountdown ? "animate-envelope-suspense" : ""
          }`}
        >
          <div className="relative overflow-hidden rounded-[1.5rem] border border-gold-500/80 bg-cream-50">
            {/* Clean Festive Top Ribbon Band (NEVER overlaps text!) */}
            <div className="relative flex flex-wrap items-center justify-between gap-3 border-b-2 border-gold-500 bg-pine-950 px-6 py-3.5 text-cream-50 sm:px-9">
              <div className="flex items-center gap-2.5">
                <ChristmasStar className="h-4 w-4 text-gold-300 animate-star-twinkle" />
                <span className="text-xs font-bold tracking-[0.2em] text-gold-300 uppercase">
                  Sobre {stepNumber} de {totalSteps}
                </span>
              </div>

              <div className="hidden items-center gap-2 sm:flex">
                <HollySprig className="h-6 w-16" />
              </div>

              <span className="rounded-full border border-gold-500/60 bg-crimson-600 px-3.5 py-1 text-[11px] font-bold tracking-wider text-cream-50 uppercase">
                {isCountdown ? "Abriendo sobre..." : "Sobre sellado"}
              </span>
            </div>

            {/* Body */}
            <div className="relative px-6 py-7 sm:px-10 sm:py-9">
              <PineCornerOrnament className="pointer-events-none absolute bottom-2.5 left-2.5 h-10 w-10 -scale-y-100 opacity-85" />
              <PineCornerOrnament className="pointer-events-none absolute bottom-2.5 right-2.5 h-10 w-10 -scale-x-100 -scale-y-100 opacity-85" />

              {/* Center Question Header */}
              <div className="text-center">
                <p className="animate-editorial-up font-script text-3xl text-crimson-600 sm:text-4xl">
                  ¿Quién le regaló a...
                </p>
                <h2 className="animate-curtain-reveal delay-75 mt-1 pb-1 font-display text-5xl leading-[1.12] font-extrabold tracking-tight text-pine-900 sm:text-6xl">
                  {receiverName}?
                </h2>
              </div>

              {/* COUNTDOWN FOCUSED STAGE */}
              {isCountdown ? (
                <div className="mt-7 flex flex-col items-center justify-center py-4">
                  <div className="relative flex h-36 w-36 items-center justify-center">
                    <svg
                      viewBox="0 0 140 140"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
                    >
                      <circle
                        cx="70"
                        cy="70"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#E4D7BE"
                        strokeWidth="5"
                      />
                      <circle
                        cx="70"
                        cy="70"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#C4253B"
                        strokeWidth="5.5"
                        strokeDasharray={RING_CIRCUMFERENCE}
                        strokeDashoffset={strokeDashoffset}
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="animate-seal-heartbeat">
                      <WaxSealStamp
                        className="h-26 w-26"
                        label={wholeSeconds !== null ? `${wholeSeconds}` : "..."}
                      />
                    </div>
                  </div>

                  <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-6 py-2.5 text-xs font-bold tracking-wider text-cream-50 uppercase">
                    <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                    <span>
                      Rompiendo sello sincronizado
                      {wholeSeconds !== null ? ` · ${wholeSeconds}` : "..."}
                    </span>
                    <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                  </div>
                </div>
              ) : (
                /* BALANCED WIDESCREEN TWO-COLUMN MYSTERY STAGE */
                <div
                  className={`mt-7 grid grid-cols-1 items-center gap-6 ${
                    dare ? "md:grid-cols-12" : ""
                  }`}
                >
                  {/* Left: Festive Dare Ticket */}
                  {dare && (
                    <div
                      key={dare.text}
                      className="animate-dare-flip md:col-span-7"
                    >
                      <div className="rounded-3xl border-2 border-gold-500 bg-pine-900 p-2.5 text-left text-cream-50 shadow-lg">
                        <div className="rounded-2xl border border-dashed border-gold-500/75 px-5 py-5 sm:px-6">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-600 px-3.5 py-1 text-[11px] font-bold tracking-wider text-cream-50 uppercase">
                              <ChristmasStar className="h-3 w-3 text-gold-300" />
                              <span>
                                Prenda · {DARE_CATEGORY_LABELS[dare.category]}
                              </span>
                            </span>

                            {isOrganizer && onRerollDare && (
                              <button
                                type="button"
                                disabled={busy}
                                onClick={onRerollDare}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/70 bg-pine-950 px-3 py-1 text-[11px] font-bold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-800 disabled:opacity-50"
                              >
                                <UiIcon name="shuffle" className="h-3 w-3" />
                                <span>Cambiar prenda</span>
                              </button>
                            )}
                          </div>

                          <div className="mt-4 flex items-start gap-3.5">
                            <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gold-500/50 bg-pine-950 sm:flex">
                              <HolidayBells className="h-10 w-10" />
                            </div>
                            <div>
                              <p className="text-[11px] font-bold tracking-wider text-gold-300 uppercase">
                                Para abrir el sobre, {receiverName} debe cumplir:
                              </p>
                              <p className="mt-1.5 font-display text-xl leading-snug font-semibold text-cream-50 sm:text-2xl">
                                “{dare.text}”
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Right (or Center if no dare): Interactive Wax Seal Medallion */}
                  <div
                    className={`flex flex-col items-center justify-center rounded-3xl border border-cream-300 bg-cream-100 px-5 py-6 text-center ${
                      dare ? "md:col-span-5" : "mx-auto w-full max-w-md"
                    }`}
                  >
                    <div className="relative flex items-center justify-center">
                      <CandyCaneBow className="pointer-events-none absolute -top-2 -left-10 h-10 w-10 opacity-85" />
                      <CandyCaneBow className="pointer-events-none absolute -top-2 -right-10 h-10 w-10 -scale-x-100 opacity-85" />

                      {isOrganizer && onRevealClick ? (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={onRevealClick}
                          title="Toca el sello de lacre para revelar"
                          aria-label="Romper sello de lacre y revelar"
                          className="group cursor-pointer rounded-full bg-transparent p-1 transition-transform duration-200 hover:scale-108 active:scale-95 disabled:opacity-50"
                        >
                          <WaxSealStamp
                            className="h-28 w-28"
                            label="ABRIR"
                          />
                        </button>
                      ) : (
                        <div className="animate-envelope-float">
                          <WaxSealStamp
                            className="h-28 w-28"
                            label="SECRETO"
                          />
                        </div>
                      )}
                    </div>

                    <p className="mt-3 text-xs leading-relaxed font-semibold text-ink-600">
                      {isOrganizer
                        ? dare
                          ? "Cuando cumpla la prenda, toca el sello rojo para revelar"
                          : "Toca el sello rojo para destapar el secreto"
                        : dare
                          ? "Cuando cumpla la prenda, el sobre se abrirá en vivo aquí"
                          : "Hagan sus apuestas antes de romper el sello"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

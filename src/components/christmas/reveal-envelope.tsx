"use client";

import React, { useState } from "react";
import {
  DARE_CATEGORY_LABELS,
  type DareCategory,
} from "@/lib/domain/dares";
import {
  ChristmasStar,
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
const RING_RADIUS = 58;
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
      rx: Number((-y * 5).toFixed(2)),
      ry: Number((x * 6).toFixed(2)),
    });
  }

  function handlePointerLeave() {
    setTilt({ rx: 0, ry: 0 });
  }

  const tiltStyle: React.CSSProperties = isCountdown
    ? {}
    : {
        transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: "transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
      };

  if (isRevealed) {
    return (
      <div
        key={`revealed-${stepNumber}`}
        className="perspective-stage relative mx-auto w-full max-w-2xl"
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
      >
        <div style={tiltStyle}>
          {/* Opened Envelope Inner Lining + Unfolding 3D Top Flap */}
          <div
            aria-hidden="true"
            className="relative mx-auto h-7 w-[90%] overflow-visible rounded-t-3xl border-x border-t border-gold-500 bg-pine-950"
          >
            <svg
              viewBox="0 0 600 90"
              preserveAspectRatio="none"
              className="animate-flap-unfold pointer-events-none absolute top-0 left-0 h-20 w-full"
            >
              <polygon
                points="0,0 600,0 300,88"
                fill="#1D5340"
                stroke="#DFA938"
                strokeWidth="1.6"
              />
            </svg>
          </div>

          {/* Rising Cozy Rounded Revealed Letter Card */}
          <article className="animate-letter-emerge relative z-10 rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 shadow-2xl">
            <div className="relative rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-6 py-9 text-center sm:px-12 sm:py-12">
              <PineCornerOrnament className="pointer-events-none absolute top-3 left-3 h-12 w-12" />
              <PineCornerOrnament className="pointer-events-none absolute top-3 right-3 h-12 w-12 -scale-x-100" />
              <PineCornerOrnament className="pointer-events-none absolute bottom-3 left-3 h-12 w-12 -scale-y-100" />
              <PineCornerOrnament className="pointer-events-none absolute bottom-3 right-3 h-12 w-12 -scale-x-100 -scale-y-100" />

              <div className="animate-editorial-scale inline-flex items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-5 py-1.5 text-xs font-bold tracking-wider text-cream-50 uppercase shadow-sm">
                <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                <span>Secreto Revelado</span>
                <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
              </div>

              <p className="animate-editorial-up delay-75 mt-4 text-xs font-semibold tracking-[0.2em] text-ink-600 uppercase">
                Sobre {stepNumber} de {totalSteps}
              </p>

              <div className="mt-6">
                <p className="animate-editorial-up delay-150 font-editorial text-xl italic text-ink-600 sm:text-2xl">
                  Quien preparó el regalo fue
                </p>
                <h2 className="animate-curtain-reveal delay-225 mt-2 pb-1 font-display text-4xl leading-[1.15] font-bold tracking-tight text-pine-900 sm:text-6xl">
                  {giverName}
                </h2>
              </div>

              <div className="my-6 flex items-center justify-center gap-4">
                <span className="animate-rule-draw delay-300 h-0.5 w-16 rounded-full bg-gold-500 sm:w-24" />
                <div className="animate-editorial-scale delay-300">
                  <HollySprig className="h-8 w-20" />
                </div>
                <span className="animate-rule-draw delay-300 h-0.5 w-16 rounded-full bg-gold-500 sm:w-24" />
              </div>

              <div className="animate-editorial-scale delay-400 inline-block rounded-2xl border border-gold-500/80 bg-gold-100 px-8 py-4">
                <p className="text-[11px] font-bold tracking-[0.2em] text-gold-600 uppercase">
                  Le regaló a
                </p>
                <p className="mt-1 font-display text-2xl font-bold text-crimson-600 sm:text-3xl">
                  {receiverName}
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    );
  }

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
      className="perspective-stage relative mx-auto w-full max-w-2xl"
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
    >
      <div style={tiltStyle}>
        <article
          className={`relative rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 shadow-2xl ${
            isCountdown ? "animate-envelope-suspense" : "animate-envelope-float"
          }`}
        >
          <div className="relative overflow-hidden rounded-[1.5rem] border border-gold-500/80 bg-cream-100 px-5 py-8 text-center sm:px-11 sm:py-10">
            {/* Geometric flat envelope flap lines (SVG, no gradients) */}
            <svg
              viewBox="0 0 600 180"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute top-0 left-0 h-28 w-full sm:h-36"
            >
              <path
                d="M0,0 H600 L318,144 Q300,154 282,144 Z"
                fill="#FFFDF8"
                stroke="#DFA938"
                strokeWidth="1.6"
              />
            </svg>

            <PineCornerOrnament className="pointer-events-none absolute bottom-2.5 left-2.5 h-10 w-10 -scale-y-100 opacity-85" />
            <PineCornerOrnament className="pointer-events-none absolute bottom-2.5 right-2.5 h-10 w-10 -scale-x-100 -scale-y-100 opacity-85" />

            <div className="relative z-10">
              <span className="animate-editorial-up inline-block rounded-full bg-gold-100 px-4 py-1 text-xs font-bold tracking-[0.18em] text-gold-600 uppercase">
                Sobre {stepNumber} de {totalSteps}
              </span>

              <p className="animate-editorial-up delay-75 mt-3 font-editorial text-2xl italic text-ink-600 sm:text-3xl">
                ¿Quién le regaló a...
              </p>

              <h2 className="animate-curtain-reveal delay-150 mt-1.5 pb-1 font-display text-4xl leading-[1.15] font-bold tracking-tight text-pine-900 sm:text-6xl">
                {receiverName}?
              </h2>

              {/* Synchronized Christmas Dare Ticket ("Prenda Navideña") */}
              {dare && !isCountdown && (
                <div
                  key={dare.text}
                  className="animate-dare-flip mx-auto mt-5 max-w-lg rounded-3xl border-2 border-gold-500 bg-pine-900 p-2 text-left text-cream-50 shadow-lg"
                >
                  <div className="rounded-2xl border border-gold-500/60 px-4 py-4 sm:px-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/80 bg-crimson-600 px-3 py-1 text-[11px] font-bold tracking-wider text-cream-50 uppercase">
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
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-gold-500/70 bg-pine-950 px-3 py-1 text-[11px] font-semibold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-800 disabled:opacity-50"
                        >
                          <UiIcon name="shuffle" className="h-3 w-3" />
                          <span>Cambiar prenda</span>
                        </button>
                      )}
                    </div>

                    <div className="mt-3 flex items-start gap-3">
                      <HolidayBells className="mt-0.5 hidden h-10 w-10 shrink-0 sm:block" />
                      <div>
                        <p className="text-[11px] font-semibold tracking-wider text-gold-300 uppercase">
                          Para abrir el sobre, {receiverName} debe cumplir:
                        </p>
                        <p className="mt-1 font-editorial text-xl leading-snug text-cream-50 sm:text-2xl">
                          “{dare.text}”
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Center Wax Seal (clickable directly by organizer to reveal!) */}
              <div className="mt-6 flex flex-col items-center justify-center">
                <div className="relative flex h-32 w-32 items-center justify-center sm:h-34 sm:w-34">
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
                        stroke="#DCCDB4"
                        strokeWidth="4"
                      />
                      <circle
                        cx="66"
                        cy="66"
                        r={RING_RADIUS}
                        fill="none"
                        stroke="#C4253B"
                        strokeWidth="4.5"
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
                      title="Toca el sello de lacre para revelar"
                      aria-label="Romper sello de lacre y revelar"
                      className="group cursor-pointer rounded-full bg-transparent p-0 transition-transform duration-200 hover:scale-108 active:scale-95 disabled:opacity-50"
                    >
                      <WaxSealStamp
                        className="h-24 w-24 sm:h-26 sm:w-26"
                        label="ABRIR"
                      />
                    </button>
                  ) : (
                    <div className={isCountdown ? "animate-seal-heartbeat" : ""}>
                      <WaxSealStamp
                        className="h-24 w-24 sm:h-26 sm:w-26"
                        label={
                          wholeSeconds !== null ? `${wholeSeconds}` : "SECRETO"
                        }
                      />
                    </div>
                  )}
                </div>

                {isCountdown ? (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-5 py-2 text-xs font-bold tracking-wider text-cream-50 uppercase">
                    <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                    <span>
                      Rompiendo sello sincronizado
                      {wholeSeconds !== null ? ` · ${wholeSeconds}` : "..."}
                    </span>
                    <ChristmasStar className="h-3.5 w-3.5 text-gold-300 animate-star-twinkle" />
                  </div>
                ) : (
                  <p className="animate-editorial-up delay-225 mt-3 text-xs font-semibold tracking-wider text-ink-600 uppercase">
                    {isOrganizer
                      ? "Cuando cumpla la prenda, toca el sello de lacre para revelar"
                      : "Esperando a que se cumpla la prenda y se rompa el sello"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}

"use client";

import React, { useState } from "react";
import {
  DARE_CATEGORY_LABELS,
  type DareCategory,
} from "@/lib/domain/dares";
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
  busy?: boolean;
  onRevealClick?: () => void;
  onRerollDare?: () => void;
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
     PHASE 3: OPENED 3-LAYER PHYSICAL ENVELOPE + RISING LETTER CARD
     Layer 1 (Back): Open crimson-lined envelope back & top flap
     Layer 2 (Middle): Festive Letter Card rising out of the pocket
     Layer 3 (Front): Overlapping cream envelope front pocket!
     ============================================================== */
  if (isRevealed) {
    return (
      <div
        key={`revealed-${stepNumber}`}
        className="perspective-stage relative mx-auto w-full max-w-3xl pt-10 sm:pt-14"
        onMouseMove={handlePointerMove}
        onMouseLeave={handlePointerLeave}
      >
        <div style={tiltStyle} className="relative">
          {/* LAYER 1 (BACK): Continuous Open Envelope Back + Crimson Inner Lining */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 right-0 left-0 z-0 h-32 sm:-top-16 sm:h-38"
          >
            <svg
              viewBox="0 0 800 160"
              preserveAspectRatio="none"
              className="block h-full w-full"
            >
              {/* Outer cream paper edge of open top flap — exact 0..800 width */}
              <path
                d="M 0,160 L 372,10 Q 400,0 428,10 L 800,160 Z"
                fill="#EDE3D0"
                stroke="#DFA938"
                strokeWidth="3"
              />
              {/* Festive Crimson Inner Envelope Lining */}
              <path
                d="M 28,160 L 378,24 Q 400,15 422,24 L 772,160 Z"
                fill="#9F1B2F"
              />
              {/* Gold inner stitch on lining */}
              <path
                d="M 52,160 L 385,36 Q 400,29 415,36 L 748,160"
                fill="none"
                stroke="#F4D483"
                strokeWidth="1.5"
                strokeDasharray="6 6"
              />
            </svg>
          </div>

          {/* Continuous Envelope Back Walls (exact same width as top flap & front pocket) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-19 right-0 bottom-0 left-0 z-0 rounded-b-3xl border-x-2 border-b-2 border-gold-500 bg-crimson-700 sm:top-21"
          />

          {/* LAYER 2 (MIDDLE): The Holiday Letter Rising Out of the Envelope! */}
          <article className="animate-letter-emerge relative z-10 mx-auto w-[90%] rounded-t-3xl border-2 border-gold-500 bg-cream-50 px-5 pt-6 pb-24 text-center shadow-2xl sm:w-[88%] sm:px-10 sm:pt-8 sm:pb-28">
            {/* Inner Gold Stationery Frame */}
            <div className="rounded-2xl border border-dashed border-gold-500/80 bg-cream-50 px-4 py-6 sm:px-8 sm:py-7">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-200 pb-4">
                <span className="inline-flex items-center gap-2 rounded-full bg-crimson-600 px-4 py-1 text-[11px] font-extrabold tracking-wider text-cream-50 uppercase">
                  <ChristmasStar className="h-3 w-3 text-gold-300 animate-star-twinkle" />
                  <span>Secreto Revelado</span>
                </span>
                <span className="rounded-full bg-gold-100 px-3.5 py-1 text-[11px] font-extrabold tracking-wider text-gold-600 uppercase">
                  Sobre {stepNumber} de {totalSteps}
                </span>
              </div>

              <p className="animate-editorial-up delay-75 font-script mt-5 text-3xl text-crimson-600 sm:text-4xl">
                ¡Sorpresa de Nochebuena!
              </p>
              <p className="animate-editorial-up delay-150 mt-0.5 text-xs font-bold tracking-[0.18em] text-ink-600 uppercase">
                Quien preparó el regalo fue
              </p>

              <h2 className="animate-curtain-reveal delay-225 mt-2 pb-1 font-display text-4xl leading-[1.14] font-extrabold tracking-tight text-pine-900 sm:text-6xl">
                {giverName}
              </h2>

              <div className="my-4 flex items-center justify-center gap-3">
                <span className="animate-rule-draw delay-300 h-0.5 w-14 rounded-full bg-gold-500 sm:w-20" />
                <HollySprig className="h-7 w-18" />
                <span className="animate-rule-draw delay-300 h-0.5 w-14 rounded-full bg-gold-500 sm:w-20" />
              </div>

              <div className="animate-editorial-scale delay-400 inline-flex flex-wrap items-center justify-center gap-2.5 rounded-full border-2 border-gold-500 bg-gold-100 px-6 py-2.5">
                <GiftBoxIllustration className="h-7 w-7" />
                <span className="text-xs font-bold tracking-wider text-gold-600 uppercase">
                  Le regaló a
                </span>
                <span className="font-display text-2xl font-extrabold text-crimson-600 sm:text-3xl">
                  {receiverName}
                </span>
              </div>
            </div>
          </article>

          {/* LAYER 3 (FRONT POCKET): Real Overlapping Envelope Pocket Holding the Letter! */}
          <div
            aria-hidden="true"
            className="pointer-events-none relative z-20 -mt-20 overflow-hidden rounded-b-3xl border-x-2 border-b-2 border-gold-500 shadow-xl sm:-mt-24"
          >
            <svg
              viewBox="0 0 800 135"
              preserveAspectRatio="none"
              className="block h-24 w-full sm:h-28"
            >
              {/* Left & Right Diagonal Side Flaps Folding Over the Letter */}
              <polygon
                points="0,0 400,78 0,135"
                fill="#F3EADF"
                stroke="#DCCDB4"
                strokeWidth="1.5"
              />
              <polygon
                points="800,0 400,78 800,135"
                fill="#EFE4D2"
                stroke="#DCCDB4"
                strokeWidth="1.5"
              />
              {/* Bottom Overlapping V-Flap */}
              <path
                d="M 0,135 L 372,56 Q 400,48 428,56 L 800,135 Z"
                fill="#FAF4E8"
                stroke="#DFA938"
                strokeWidth="2"
              />
            </svg>

            {/* Unsealed Gold Star Badge centered on the pocket */}
            <div className="absolute top-8 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-gold-500 bg-pine-900 px-4 py-1 text-[10px] font-extrabold tracking-[0.2em] text-gold-300 uppercase shadow-sm sm:top-10">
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
     PHASE 1 & 2: AUTHENTIC SEALED CHRISTMAS ENVELOPE (MYSTERY / COUNTDOWN)
     Real tactile envelope silhouette:
     - Par-Avion holiday airmail top & bottom stripes
     - Overlapping folded top V-flap locked by the Crimson Wax Seal
     - North Pole Postage Stamp & Postmark
     - Recipient Calligraphy Address + Attached Prenda Gift Tag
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
                    ? dare
                      ? "Una vez cumplida la prenda, toca el sello rojo para abrir"
                      : "Toca el sello rojo para abrir el sobre"
                    : "Mira la pantalla · El sobre se abrirá aquí en vivo"}
                </p>
              )}
            </div>
          </div>

          {/* Bottom Holiday Airmail Trim */}
          <AirmailStripeBar />
        </article>

        {/* Attached Festive Gift-Tag Dare Ticket (Cleanly Suspended Below the Envelope!) */}
        {dare && !isCountdown && (
          <div
            key={dare.text}
            className="animate-dare-flip relative mx-auto mt-4 max-w-2xl"
          >
            {/* Little Gold Ribbon Connector Tying the Tag to the Envelope */}
            <div
              aria-hidden="true"
              className="mx-auto -mt-4 mb-0 flex justify-center"
            >
              <span className="h-4 w-0.5 bg-gold-500" />
            </div>

            <div className="rounded-2xl border-2 border-gold-500 bg-pine-950 p-2 text-cream-50 shadow-xl">
              <div className="flex flex-col gap-3 rounded-xl border border-dashed border-gold-500/70 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-gold-500/50 bg-pine-900 sm:flex">
                    <HolidayBells className="h-9 w-9" />
                  </div>
                  <div className="min-w-0 text-left">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-crimson-600 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-cream-50 uppercase">
                        <ChristmasStar className="h-2.5 w-2.5 text-gold-300" />
                        <span>Prenda · {DARE_CATEGORY_LABELS[dare.category]}</span>
                      </span>
                      <span className="text-[11px] font-bold tracking-wide text-gold-300">
                        Turno de {receiverName}:
                      </span>
                    </div>
                    <p className="mt-1 font-display text-base leading-snug font-semibold text-cream-50 sm:text-lg">
                      “{dare.text}”
                    </p>
                  </div>
                </div>

                {isOrganizer && onRerollDare && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={onRerollDare}
                    className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-gold-500/80 bg-pine-900 px-3.5 py-2 text-[11px] font-bold tracking-wider text-gold-300 uppercase transition-colors hover:bg-pine-800 disabled:opacity-50"
                  >
                    <UiIcon name="shuffle" className="h-3.5 w-3.5" />
                    <span>Cambiar</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

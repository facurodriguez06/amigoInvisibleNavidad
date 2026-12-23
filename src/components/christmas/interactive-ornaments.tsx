"use client";

import React, { useState } from "react";
import {
  playGiftPopChime,
  playJingleBellRing,
  playSnowShakeChime,
  playStarTwinkleChime,
} from "@/lib/audio/holiday-chimes";
import {
  ChristmasStar,
  GiftBoxIllustration,
  HangingStarOrnament,
  HolidayBells,
  SnowyPineTree,
} from "./ornaments";

const SNOW_PUFFS = [
  { left: "18%", top: "24%", dx: "-16px", size: 7, delay: "0ms" },
  { left: "35%", top: "18%", dx: "12px", size: 6, delay: "40ms" },
  { left: "64%", top: "22%", dx: "18px", size: 8, delay: "20ms" },
  { left: "78%", top: "38%", dx: "14px", size: 6, delay: "70ms" },
  { left: "24%", top: "48%", dx: "-18px", size: 8, delay: "50ms" },
  { left: "50%", top: "40%", dx: "-6px", size: 7, delay: "90ms" },
  { left: "68%", top: "58%", dx: "20px", size: 7, delay: "30ms" },
  { left: "32%", top: "64%", dx: "-12px", size: 6, delay: "80ms" },
];

/**
 * Interactive snow-laden Christmas pine tree:
 * Tap/click it to shake the branches, drop a shower of snowflakes,
 * flash its lights, and chime gently.
 */
export function InteractiveSnowyPine({
  className = "h-32 w-28",
  onTap,
}: {
  className?: string;
  onTap?: () => void;
}) {
  const [shakeCount, setShakeCount] = useState(0);
  const [lit, setLit] = useState(false);

  function handleShake() {
    setShakeCount((c) => c + 1);
    setLit(true);
    playSnowShakeChime();
    onTap?.();
    setTimeout(() => setLit(false), 680);
  }

  return (
    <button
      type="button"
      onClick={handleShake}
      title="Presiona el pino para sacudir la nieve"
      aria-label="Sacudir pino navideño nevado"
      className="group relative inline-flex cursor-pointer items-end justify-center bg-transparent p-0 focus:outline-none"
    >
      {/* Falling snow puff particles triggered on every shake */}
      {shakeCount > 0 && (
        <span
          key={`snow-${shakeCount}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-visible"
        >
          {SNOW_PUFFS.map((puff, idx) => (
            <span
              key={idx}
              style={
                {
                  left: puff.left,
                  top: puff.top,
                  width: `${puff.size}px`,
                  height: `${puff.size}px`,
                  animationDelay: puff.delay,
                  "--snow-dx": puff.dx,
                } as React.CSSProperties
              }
              className="animate-snow-puff absolute rounded-full bg-cream-50"
            />
          ))}
        </span>
      )}

      <div
        key={`tree-${shakeCount}`}
        className={`transition-transform duration-200 group-hover:scale-105 ${
          shakeCount > 0 ? "animate-pine-shake" : ""
        }`}
      >
        <SnowyPineTree className={className} lit={lit} />
      </div>
    </button>
  );
}

const STAR_SPARKS = [
  { x: "0px", y: "-22px" },
  { x: "19px", y: "-11px" },
  { x: "19px", y: "11px" },
  { x: "0px", y: "22px" },
  { x: "-19px", y: "11px" },
  { x: "-19px", y: "-11px" },
];

/**
 * Clickable twinkling golden Christmas star that spins, bursts flat gold sparks,
 * and chimes a bright harp note when tapped.
 */
export function InteractiveTwinkleStar({
  className = "h-7 w-7",
  noteIndex = 0,
  colorClass = "text-gold-300",
  onTap,
}: {
  className?: string;
  noteIndex?: number;
  colorClass?: string;
  onTap?: () => void;
}) {
  const [popCount, setPopCount] = useState(0);

  function handleTap() {
    setPopCount((c) => c + 1);
    playStarTwinkleChime(noteIndex);
    onTap?.();
  }

  return (
    <button
      type="button"
      onClick={handleTap}
      title="Toca la estrella para hacerla brillar"
      aria-label="Hacer brillar estrella navideña"
      className={`group relative inline-flex cursor-pointer items-center justify-center rounded-full bg-transparent p-1.5 transition-transform hover:scale-125 focus:outline-none ${colorClass}`}
    >
      {popCount > 0 && (
        <span
          key={`sparks-${popCount}`}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          {STAR_SPARKS.map((sp, idx) => (
            <span
              key={idx}
              style={
                {
                  "--spark-x": sp.x,
                  "--spark-y": sp.y,
                } as React.CSSProperties
              }
              className="animate-spark-fly absolute h-1.5 w-1.5 rotate-45 bg-cream-50"
            />
          ))}
        </span>
      )}

      <div
        key={`star-${popCount}`}
        className={popCount > 0 ? "animate-star-pop" : "animate-star-twinkle"}
      >
        <ChristmasStar className={className} />
      </div>
    </button>
  );
}

/**
 * Clickable holiday jingle bells that swing and ring playfully on tap.
 */
export function InteractiveJingleBells({
  className = "h-12 w-12",
}: {
  className?: string;
}) {
  const [ringCount, setRingCount] = useState(0);

  function handleRing() {
    setRingCount((c) => c + 1);
    playJingleBellRing();
  }

  return (
    <button
      type="button"
      onClick={handleRing}
      title="Toca las campanas para hacerlas sonar"
      aria-label="Hacer sonar campanas navideñas"
      className="cursor-pointer bg-transparent p-0 transition-transform hover:scale-110 focus:outline-none"
    >
      <div
        key={`bell-${ringCount}`}
        className={ringCount > 0 ? "animate-bell-jingle" : ""}
      >
        <HolidayBells className={className} />
      </div>
    </button>
  );
}

const GIFT_STARS = [
  { x: "-18px", y: "-26px" },
  { x: "-5px", y: "-34px" },
  { x: "8px", y: "-32px" },
  { x: "20px", y: "-24px" },
];

/**
 * Clickable festive gift parcel that hops and pops golden stars upward on tap.
 */
export function InteractiveGiftBox({
  className = "h-20 w-20",
  onTap,
}: {
  className?: string;
  onTap?: () => void;
}) {
  const [hopCount, setHopCount] = useState(0);

  function handleHop() {
    setHopCount((c) => c + 1);
    playGiftPopChime();
    onTap?.();
  }

  return (
    <button
      type="button"
      onClick={handleHop}
      title="Toca el regalo"
      aria-label="Agitar caja de regalo navideña"
      className="group relative inline-flex cursor-pointer items-center justify-center bg-transparent p-0 focus:outline-none"
    >
      {hopCount > 0 && (
        <span
          key={`gift-stars-${hopCount}`}
          aria-hidden="true"
          className="pointer-events-none absolute top-2 left-1/2 -translate-x-1/2"
        >
          {GIFT_STARS.map((st, idx) => (
            <span
              key={idx}
              style={
                {
                  "--spark-x": st.x,
                  "--spark-y": st.y,
                } as React.CSSProperties
              }
              className="animate-spark-fly absolute h-2 w-2 rotate-45 bg-gold-500"
            />
          ))}
        </span>
      )}

      <div
        key={`gift-${hopCount}`}
        className={`transition-transform duration-200 group-hover:scale-105 ${
          hopCount > 0 ? "animate-gift-hop" : "animate-envelope-float"
        }`}
      >
        <GiftBoxIllustration className={className} />
      </div>
    </button>
  );
}

/**
 * Interactive hanging faceted Christmas Star ornament:
 * Swings gently like a holiday mobile, and bursts sparks + chimes when tapped!
 */
export function InteractiveHangingStar({
  variant = "gold",
  className = "h-36 w-14",
  noteIndex = 0,
  idleClass = "animate-bauble-slower",
  onTap,
}: {
  variant?: "gold" | "ivory" | "crimson";
  className?: string;
  noteIndex?: number;
  idleClass?: string;
  onTap?: () => void;
}) {
  const [tapCount, setTapCount] = useState(0);

  function handleTap() {
    setTapCount((c) => c + 1);
    playStarTwinkleChime(noteIndex);
    onTap?.();
  }

  return (
    <button
      type="button"
      onClick={handleTap}
      title="Toca la estrella colgante"
      aria-label="Hacer sonar estrella navideña colgante"
      className="group relative cursor-pointer bg-transparent p-0 focus:outline-none"
    >
      {tapCount > 0 && (
        <span
          key={`hang-sparks-${tapCount}`}
          aria-hidden="true"
          className="pointer-events-none absolute top-[62%] left-1/2 -translate-x-1/2 -translate-y-1/2"
        >
          {STAR_SPARKS.map((sp, idx) => (
            <span
              key={idx}
              style={
                {
                  "--spark-x": sp.x,
                  "--spark-y": sp.y,
                } as React.CSSProperties
              }
              className="animate-spark-fly absolute h-2 w-2 rotate-45 bg-gold-300"
            />
          ))}
        </span>
      )}

      <div
        key={`hang-star-${tapCount}`}
        className={tapCount > 0 ? "animate-bauble-tap" : idleClass}
      >
        <HangingStarOrnament variant={variant} className={className} />
      </div>
    </button>
  );
}

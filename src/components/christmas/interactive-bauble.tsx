"use client";

import React, { useState } from "react";
import { playOrnamentChime } from "@/lib/audio/holiday-chimes";
import { HangingBauble } from "./ornaments";

/**
 * Interactive clickable Christmas ornament that swings and chimes softly on tap.
 */
export function InteractiveBauble({
  variant = "crimson",
  className = "h-32 w-14",
  pitchIndex = 0,
  idleClass = "animate-bauble-slow",
  onTap,
}: {
  variant?: "crimson" | "gold" | "pine" | "snowflake";
  className?: string;
  pitchIndex?: number;
  idleClass?: string;
  onTap?: () => void;
}) {
  const [tapCount, setTapCount] = useState(0);

  function handleTap() {
    setTapCount((c) => c + 1);
    playOrnamentChime(pitchIndex);
    onTap?.();
  }

  return (
    <button
      type="button"
      onClick={handleTap}
      title="Toca el adorno para hacerlo sonar"
      aria-label="Hacer sonar adorno navideño"
      className="cursor-pointer bg-transparent p-0 focus:outline-none"
    >
      <div
        key={tapCount}
        className={tapCount > 0 ? "animate-bauble-tap" : idleClass}
      >
        <HangingBauble variant={variant} className={className} />
      </div>
    </button>
  );
}

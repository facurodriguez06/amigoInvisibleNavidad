"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChristmasStar } from "./ornaments";

interface TimeParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

function computeParts(targetMs: number, nowMs: number): TimeParts {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, arrived: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, arrived: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

export function ChristmasCountdown({
  targetIso,
  serverOffsetMs = 0,
  onStatusChange,
}: {
  targetIso: string;
  serverOffsetMs?: number;
  onStatusChange?: (arrived: boolean) => void;
}) {
  const [parts, setParts] = useState<TimeParts | null>(null);
  const lastArrivedRef = useRef<boolean | null>(null);

  useEffect(() => {
    const targetMs = new Date(targetIso).getTime();
    if (Number.isNaN(targetMs)) return;

    const update = () => {
      const next = computeParts(targetMs, Date.now() + serverOffsetMs);
      setParts(next);
      if (lastArrivedRef.current !== next.arrived) {
        lastArrivedRef.current = next.arrived;
        onStatusChange?.(next.arrived);
      }
    };

    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [targetIso, serverOffsetMs, onStatusChange]);

  if (!parts) {
    return (
      <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-gold-500/80 bg-pine-950 px-4 py-4 text-cream-50">
        <p className="text-[10px] font-bold tracking-[0.2em] text-gold-300 uppercase">
          Falta para iniciar el Amigo Invisible
        </p>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {["Días", "Horas", "Min", "Seg"].map((label) => (
            <div
              key={label}
              className="rounded-xl border border-gold-500/40 bg-pine-900 px-2 py-2.5"
            >
              <p className="font-display text-2xl font-extrabold text-cream-50 tabular-nums">
                --
              </p>
              <p className="mt-0.5 text-[10px] font-bold tracking-wider text-gold-300 uppercase">
                {label}
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (parts.arrived) {
    return (
      <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border-2 border-gold-500 bg-pine-950 px-5 py-2.5 text-xs font-extrabold tracking-[0.16em] text-gold-300 uppercase shadow-sm">
        <ChristmasStar className="h-4 w-4 text-gold-300 animate-star-twinkle" />
        <span>¡Llegó la hora! Ya se puede comenzar</span>
        <ChristmasStar className="h-4 w-4 text-gold-300 animate-star-twinkle" />
      </div>
    );
  }

  const cells = [
    { value: String(parts.days), label: "Días" },
    { value: pad2(parts.hours), label: "Horas" },
    { value: pad2(parts.minutes), label: "Min" },
    { value: pad2(parts.seconds), label: "Seg" },
  ];

  return (
    <div className="mx-auto mt-5 max-w-md rounded-2xl border-2 border-gold-500/80 bg-pine-950 px-4 py-4 text-cream-50 shadow-md">
      <div className="flex items-center justify-center gap-2 text-[10px] font-extrabold tracking-[0.2em] text-gold-300 uppercase">
        <ChristmasStar className="h-3 w-3 text-crimson-500" />
        <span>Falta para que empiece el juego</span>
        <ChristmasStar className="h-3 w-3 text-crimson-500" />
      </div>

      <div className="mt-3 grid grid-cols-4 gap-1.5 sm:gap-3">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-gold-500/50 bg-pine-900 px-1 py-2.5 text-center sm:px-2"
          >
            <p className="font-display text-xl leading-none font-extrabold text-cream-50 tabular-nums sm:text-3xl">
              {cell.value}
            </p>
            <p className="mt-1 text-[9px] font-bold tracking-normal text-gold-300 uppercase sm:text-[10px] sm:tracking-wider">
              {cell.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

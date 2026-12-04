"use client";

import React, { useEffect, useState } from "react";
import { ChristmasStar } from "./ornaments";

const MONTHS_ES: Record<string, number> = {
  enero: 0,
  febrero: 1,
  marzo: 2,
  abril: 3,
  mayo: 4,
  junio: 5,
  julio: 6,
  agosto: 7,
  septiembre: 8,
  setiembre: 8,
  octubre: 9,
  noviembre: 10,
  diciembre: 11,
};

function resolveTargetDate(eventDate: string | null | undefined): Date {
  const now = new Date();
  const year = now.getFullYear();

  if (eventDate) {
    const trimmed = eventDate.trim().toLowerCase();

    // ISO YYYY-MM-DD
    const iso = trimmed.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (iso) {
      const y = Number.parseInt(iso[1], 10);
      const m = Number.parseInt(iso[2], 10) - 1;
      const d = Number.parseInt(iso[3], 10);
      return new Date(y, m, d, 23, 59, 59);
    }

    // Spanish text e.g. "24 de diciembre" or "25 de diciembre 2026"
    const es = trimmed.match(/(\d{1,2})\s+de\s+([a-záéíóú]+)(?:\s+(\d{4}))?/);
    if (es) {
      const d = Number.parseInt(es[1], 10);
      const monthName = es[2];
      const m = MONTHS_ES[monthName];
      if (m !== undefined && d >= 1 && d <= 31) {
        const parsedYear = es[3] ? Number.parseInt(es[3], 10) : year;
        // For "24 de diciembre", count down to midnight (23:59:59 of Dec 24)
        let candidate =
          m === 11 && d === 24
            ? new Date(parsedYear, 11, 24, 23, 59, 59)
            : new Date(parsedYear, m, d, 0, 0, 0);
        if (!es[3] && candidate.getTime() < now.getTime() - 24 * 3600 * 1000) {
          candidate =
            m === 11 && d === 24
              ? new Date(parsedYear + 1, 11, 24, 23, 59, 59)
              : new Date(parsedYear + 1, m, d, 0, 0, 0);
        }
        return candidate;
      }
    }
  }

  // Default: Nochebuena midnight (Dec 24 23:59:59)
  let target = new Date(year, 11, 24, 23, 59, 59);
  if (target.getTime() < now.getTime() - 24 * 3600 * 1000) {
    target = new Date(year + 1, 11, 24, 23, 59, 59);
  }
  return target;
}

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
  eventDate,
}: {
  eventDate: string | null | undefined;
}) {
  const [parts, setParts] = useState<TimeParts | null>(null);

  useEffect(() => {
    const targetMs = resolveTargetDate(eventDate).getTime();
    const update = () => {
      setParts(computeParts(targetMs, Date.now()));
    };
    update();
    const id = setInterval(update, 1000);
    return () => clearInterval(id);
  }, [eventDate]);

  if (!parts) {
    return (
      <div className="mx-auto mt-5 max-w-md rounded-2xl border border-gold-500/70 bg-pine-950 px-4 py-4 text-cream-50">
        <p className="text-[10px] font-bold tracking-[0.2em] text-gold-300 uppercase">
          Cuenta regresiva para la revelación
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
      <div className="mx-auto mt-5 inline-flex items-center gap-2 rounded-full border-2 border-gold-500 bg-pine-950 px-5 py-2.5 text-xs font-extrabold tracking-[0.16em] text-gold-300 uppercase">
        <ChristmasStar className="h-4 w-4 text-gold-300 animate-star-twinkle" />
        <span>¡Llegó el momento de la revelación!</span>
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
        <span>Cuenta regresiva para Nochebuena</span>
        <ChristmasStar className="h-3 w-3 text-crimson-500" />
      </div>

      <div className="mt-3 grid grid-cols-4 gap-2 sm:gap-3">
        {cells.map((cell) => (
          <div
            key={cell.label}
            className="rounded-xl border border-gold-500/50 bg-pine-900 px-2 py-2.5 text-center"
          >
            <p className="font-display text-2xl leading-none font-extrabold text-cream-50 tabular-nums sm:text-3xl">
              {cell.value}
            </p>
            <p className="mt-1 text-[10px] font-bold tracking-wider text-gold-300 uppercase">
              {cell.label}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

const MONTHS_ES: Record<string, number> = {
  enero: 1,
  febrero: 2,
  marzo: 3,
  abril: 4,
  mayo: 5,
  junio: 6,
  julio: 7,
  agosto: 8,
  septiembre: 9,
  setiembre: 9,
  octubre: 10,
  noviembre: 11,
  diciembre: 12,
};

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Resolves the exact target start Date for an event.
 * - Prefers explicit `startsAt` ISO timestamp when set.
 * - Falls back to parsing `eventDate` using Argentina timezone (-03:00) so server
 *   (UTC) and clients agree to the exact second.
 * - Defaults to Dec 24 at 23:59:59 (-03:00).
 */
export function resolveEventStartAt(
  startsAt: string | null | undefined,
  eventDate: string | null | undefined,
  referenceNow: Date = new Date()
): Date {
  if (startsAt) {
    const parsed = new Date(startsAt);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }

  const year = referenceNow.getUTCFullYear();

  if (eventDate) {
    const trimmed = eventDate.trim().toLowerCase();

    // ISO YYYY-MM-DD (optionally with HH:MM)
    const iso = trimmed.match(
      /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[t\s](\d{1,2}):(\d{2}))?/
    );
    if (iso) {
      const y = Number.parseInt(iso[1], 10);
      const m = Number.parseInt(iso[2], 10);
      const d = Number.parseInt(iso[3], 10);
      const hh = iso[4] ? Number.parseInt(iso[4], 10) : 23;
      const mm = iso[5] ? Number.parseInt(iso[5], 10) : 59;
      return new Date(
        `${y}-${pad2(m)}-${pad2(d)}T${pad2(hh)}:${pad2(mm)}:00-03:00`
      );
    }

    // Spanish date e.g. "24 de diciembre", "24 de diciembre 23:30"
    const es = trimmed.match(
      /(\d{1,2})\s+de\s+([a-záéíóú]+)(?:\s+(\d{4}))?(?:[,\s]+(?:a las\s+)?(\d{1,2}):(\d{2}))?/
    );
    if (es) {
      const d = Number.parseInt(es[1], 10);
      const m = MONTHS_ES[es[2]];
      if (m && d >= 1 && d <= 31) {
        const y = es[3] ? Number.parseInt(es[3], 10) : year;
        const hh = es[4] ? Number.parseInt(es[4], 10) : m === 12 && d === 24 ? 23 : 0;
        const mm = es[5] ? Number.parseInt(es[5], 10) : m === 12 && d === 24 ? 59 : 0;
        let candidate = new Date(
          `${y}-${pad2(m)}-${pad2(d)}T${pad2(hh)}:${pad2(mm)}:00-03:00`
        );
        if (!es[3] && candidate.getTime() < referenceNow.getTime() - 24 * 3600 * 1000) {
          candidate = new Date(
            `${y + 1}-${pad2(m)}-${pad2(d)}T${pad2(hh)}:${pad2(mm)}:00-03:00`
          );
        }
        return candidate;
      }
    }
  }

  let fallback = new Date(`${year}-12-24T23:59:59-03:00`);
  if (fallback.getTime() < referenceNow.getTime() - 24 * 3600 * 1000) {
    fallback = new Date(`${year + 1}-12-24T23:59:59-03:00`);
  }
  return fallback;
}

export function isCountdownComplete(
  startsAt: string | null | undefined,
  eventDate: string | null | undefined,
  now: Date = new Date()
): boolean {
  const target = resolveEventStartAt(startsAt, eventDate, now);
  return now.getTime() >= target.getTime();
}

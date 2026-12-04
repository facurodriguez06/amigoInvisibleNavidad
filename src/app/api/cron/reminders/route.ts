import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";
import { resolveEventStartAt } from "@/lib/domain/schedule";
import { sendReminderEmail } from "@/lib/email/mailer";

const ONE_DAY_WINDOW_MS = 26 * 60 * 60 * 1000;

function getExpectedCronSecret(): string {
  return (
    process.env.CRON_SECRET?.trim() ||
    process.env.EMAIL_WEBHOOK_SECRET?.trim() ||
    ""
  );
}

function getBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

/**
 * Automatic 24-hour reminder cron endpoint.
 * Call hourly via Google Apps Script Time-Driven Trigger or cron-job.org:
 *   GET /api/cron/reminders?secret=<CRON_SECRET or EMAIL_WEBHOOK_SECRET>
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const querySecret = url.searchParams.get("secret")?.trim() || "";
  const authHeader = request.headers.get("authorization") || "";
  const bearerSecret = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : "";

  try {
    const expected = getExpectedCronSecret();

    if (expected && querySecret !== expected && bearerSecret !== expected) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    const repo = getRepository();
    const pendingEvents = await repo.listDrawnEventsPendingReminder();
    const now = new Date();
    const baseUrl = getBaseUrl(request);

    const processed: {
      code: string;
      sent: number;
      failed: number;
    }[] = [];

    for (const event of pendingEvents) {
      const target = resolveEventStartAt(event.startsAt, event.eventDate, now);
      const msUntilStart = target.getTime() - now.getTime();

      // Send reminder when between 0h and 26h before the scheduled start
      if (msUntilStart > 0 && msUntilStart <= ONE_DAY_WINDOW_MS) {
        const participants = await repo.listParticipants(event.id);
        const roomUrl = `${baseUrl}/sala/${encodeURIComponent(event.code)}`;

        let sent = 0;
        let failed = 0;

        for (const person of participants) {
          const result = await sendReminderEmail(person.email, {
            participantName: person.name,
            eventTitle: event.title,
            eventDate: event.eventDate,
            roomCode: event.code,
            roomUrl,
          });
          if (result.status === "SENT" || result.status === "SIMULATED") {
            sent++;
          } else {
            failed++;
          }
        }

        if (sent > 0) {
          await repo.markEventReminderSent(event.id);
        }

        processed.push({ code: event.code, sent, failed });
      }
    }

    return NextResponse.json(
      {
        ok: true,
        checkedEvents: pendingEvents.length,
        remindersTriggered: processed.length,
        processed,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/cron/reminders error:", error);
    return NextResponse.json(
      { error: "Error ejecutando los recordatorios." },
      { status: 500 }
    );
  }
}

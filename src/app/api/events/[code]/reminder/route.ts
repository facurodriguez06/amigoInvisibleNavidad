import { NextResponse } from "next/server";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";
import { sendReminderEmail } from "@/lib/email/mailer";

function getBaseUrl(request: Request): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/+$/, "");
  const url = new URL(request.url);
  return `${url.protocol}//${url.host}`;
}

/**
 * Organizer-triggered endpoint to send the "Mañana es el Amigo Invisible"
 * reminder email to all participants immediately.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code: rawCode } = await context.params;
    const code = normalizeRoomCode(rawCode);
    const repo = getRepository();
    const event = await repo.findEventByCode(code);

    if (!event) {
      return NextResponse.json(
        { error: "Sorteo no encontrado." },
        { status: 404 }
      );
    }

    const authenticated = await isOrganizerAuthenticated(
      event.code,
      event.organizerPinHash
    );
    if (!authenticated) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    const participants = await repo.listParticipants(event.id);
    if (participants.length === 0) {
      return NextResponse.json(
        { error: "No hay participantes cargados todavía." },
        { status: 409 }
      );
    }

    const roomUrl = `${getBaseUrl(request)}/sala/${encodeURIComponent(event.code)}`;
    let sent = 0;
    let simulated = 0;
    let failed = 0;

    for (const person of participants) {
      const result = await sendReminderEmail(person.email, {
        participantName: person.name,
        eventTitle: event.title,
        eventDate: event.eventDate,
        roomCode: event.code,
        roomUrl,
      });
      if (result.status === "SENT") sent++;
      else if (result.status === "SIMULATED") simulated++;
      else failed++;
    }

    const updated =
      sent > 0 || simulated > 0
        ? await repo.markEventReminderSent(event.id)
        : event;

    return NextResponse.json({
      ok: true,
      sent,
      simulated,
      failed,
      reminderSentAt: updated.reminderSentAt,
    });
  } catch (error) {
    console.error("POST /api/events/[code]/reminder error:", error);
    return NextResponse.json(
      { error: "No pudimos enviar el correo recordatorio." },
      { status: 500 }
    );
  }
}

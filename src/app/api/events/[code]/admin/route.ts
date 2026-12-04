import { NextResponse } from "next/server";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository, getStorageMode } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";
import { resolveEventStartAt } from "@/lib/domain/schedule";
import { isSmtpConfigured } from "@/lib/email/mailer";

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code: rawCode } = await context.params;
    const code = normalizeRoomCode(rawCode);
    const repo = getRepository();
    const event = await repo.findEventByCode(code);

    if (!event) {
      return NextResponse.json(
        { error: "No encontramos un sorteo con ese codigo." },
        { status: 404 }
      );
    }

    const authenticated = await isOrganizerAuthenticated(
      event.code,
      event.organizerPinHash
    );

    if (!authenticated) {
      return NextResponse.json(
        {
          authenticated: false,
          eventTitle: event.title,
          code: event.code,
        },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const participants = await repo.listParticipants(event.id);

    return NextResponse.json(
      {
        authenticated: true,
        storageMode: getStorageMode(),
        smtpConfigured: isSmtpConfigured(),
        event: {
          code: event.code,
          title: event.title,
          budget: event.budget,
          eventDate: event.eventDate,
          startsAt: resolveEventStartAt(
            event.startsAt,
            event.eventDate
          ).toISOString(),
          reminderSentAt: event.reminderSentAt,
          notes: event.notes,
          daresEnabled: event.daresEnabled,
          customDares: event.customDares,
          status: event.status,
          revealPhase: event.revealPhase,
          currentStepIndex: event.currentStepIndex,
          createdAt: event.createdAt,
          drawnAt: event.drawnAt,
        },
        participants: participants.map((p) => ({
          id: p.id,
          name: p.name,
          email: p.email,
          confirmedAt: p.confirmedAt,
          emailStatus: p.emailStatus,
          emailError: p.emailError,
          emailSentAt: p.emailSentAt,
        })),
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/events/[code]/admin error:", error);
    return NextResponse.json(
      { error: "Error al cargar el panel del organizador." },
      { status: 500 }
    );
  }
}

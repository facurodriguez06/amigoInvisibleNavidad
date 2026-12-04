import { NextResponse } from "next/server";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";
import { sendSecretSantaEmail } from "@/lib/email/mailer";

function resolvePublicOrigin(request: Request): string | null {
  const configured = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (configured) return configured.replace(/\/$/, "");
  const proto = request.headers.get("x-forwarded-proto") || "http";
  const host = request.headers.get("x-forwarded-host") || request.headers.get("host");
  if (!host) return null;
  return `${proto}://${host}`;
}

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string; participantId: string }> }
) {
  try {
    const { code: rawCode, participantId: rawId } = await context.params;
    const code = normalizeRoomCode(rawCode);
    const participantId = Number(rawId);

    if (!Number.isInteger(participantId) || participantId <= 0) {
      return NextResponse.json(
        { error: "Participante invalido." },
        { status: 400 }
      );
    }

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

    if (event.status === "DRAFT") {
      return NextResponse.json(
        { error: "Todavia no se realizo el sorteo." },
        { status: 409 }
      );
    }

    const assignments = await repo.listAssignmentsWithParticipants(event.id);
    const match = assignments.find((a) => a.giver.id === participantId);
    if (!match) {
      return NextResponse.json(
        { error: "No encontramos la asignacion de este participante." },
        { status: 404 }
      );
    }

    const origin = resolvePublicOrigin(request);
    const revealUrl = origin ? `${origin}/sala/${event.code}` : null;
    const confirmToken = await repo.ensureParticipantConfirmToken(
      match.giver.id
    );
    const confirmUrl = origin
      ? `${origin}/confirmar/${encodeURIComponent(confirmToken)}`
      : null;

    const result = await sendSecretSantaEmail(match.giver.email, {
      eventTitle: event.title,
      giverName: match.giver.name,
      receiverName: match.receiver.name,
      budget: event.budget,
      eventDate: event.eventDate,
      notes: event.notes,
      revealUrl,
      confirmUrl,
    });

    await repo.updateParticipantEmailStatus(
      match.giver.id,
      result.status,
      result.errorMessage
    );

    return NextResponse.json({
      ok: result.status !== "FAILED",
      emailStatus: result.status,
      emailError: result.errorMessage,
    });
  } catch (error) {
    console.error("POST resend email error:", error);
    return NextResponse.json(
      { error: "No se pudo reenviar el correo." },
      { status: 500 }
    );
  }
}

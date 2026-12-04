import { NextResponse } from "next/server";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";
import { pickDaresForAssignments } from "@/lib/domain/dares";
import { generateSecretDraw } from "@/lib/domain/draw";
import { isSmtpConfigured, sendSecretSantaEmail } from "@/lib/email/mailer";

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

    if (event.status !== "DRAFT") {
      return NextResponse.json(
        { error: "Este sorteo ya fue realizado." },
        { status: 409 }
      );
    }

    const participants = await repo.listParticipants(event.id);
    if (participants.length < 3) {
      return NextResponse.json(
        { error: "Agrega al menos 3 participantes antes de sortear." },
        { status: 400 }
      );
    }

    const pairs = generateSecretDraw(participants.map((p) => p.id));
    const assignedDares = pickDaresForAssignments(pairs.length, event.customDares);
    const pairsWithDares = pairs.map((pair, idx) => ({
      ...pair,
      dare: assignedDares[idx],
    }));

    await repo.saveDrawAssignments(event.id, pairsWithDares);

    const assignments = await repo.listAssignmentsWithParticipants(event.id);
    const origin = resolvePublicOrigin(request);
    const revealUrl = origin ? `${origin}/sala/${event.code}` : null;

    let sent = 0;
    let simulated = 0;
    let failed = 0;

    for (const item of assignments) {
      const confirmToken = await repo.ensureParticipantConfirmToken(
        item.giver.id
      );
      const confirmUrl = origin
        ? `${origin}/confirmar/${encodeURIComponent(confirmToken)}`
        : null;

      const result = await sendSecretSantaEmail(item.giver.email, {
        eventTitle: event.title,
        giverName: item.giver.name,
        receiverName: item.receiver.name,
        budget: event.budget,
        eventDate: event.eventDate,
        notes: event.notes,
        revealUrl,
        confirmUrl,
      });

      await repo.updateParticipantEmailStatus(
        item.giver.id,
        result.status,
        result.errorMessage
      );

      if (result.status === "SENT") sent++;
      else if (result.status === "SIMULATED") simulated++;
      else failed++;
    }

    const updatedParticipants = await repo.listParticipants(event.id);

    return NextResponse.json({
      ok: true,
      smtpConfigured: isSmtpConfigured(),
      summary: { total: assignments.length, sent, simulated, failed },
      participants: updatedParticipants.map((p) => ({
        id: p.id,
        name: p.name,
        email: p.email,
        confirmedAt: p.confirmedAt,
        emailStatus: p.emailStatus,
        emailError: p.emailError,
        emailSentAt: p.emailSentAt,
      })),
    });
  } catch (error) {
    console.error("POST /api/events/[code]/draw error:", error);
    return NextResponse.json(
      { error: "Ocurrio un error al ejecutar el sorteo." },
      { status: 500 }
    );
  }
}

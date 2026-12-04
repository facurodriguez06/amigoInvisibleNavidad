import { NextResponse } from "next/server";
import { getRepository } from "@/lib/db";

function sanitizeToken(raw: string): string {
  return raw.trim().replace(/[^a-fA-F0-9]/g, "");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token: rawToken } = await context.params;
    const token = sanitizeToken(rawToken);
    if (token.length < 16) {
      return NextResponse.json(
        { error: "Enlace de confirmación inválido." },
        { status: 404 }
      );
    }

    const repo = getRepository();
    const match = await repo.findParticipantByConfirmToken(token);
    if (!match) {
      return NextResponse.json(
        { error: "No encontramos una invitación con este enlace." },
        { status: 404 }
      );
    }

    const allParticipants = await repo.listParticipants(match.event.id);
    const participantStatuses = allParticipants.map((p) => ({
      name: p.name,
      confirmed: Boolean(p.confirmedAt),
      confirmedAt: p.confirmedAt,
    }));

    return NextResponse.json(
      {
        participantName: match.participant.name,
        confirmed: Boolean(match.participant.confirmedAt),
        confirmedAt: match.participant.confirmedAt,
        event: {
          code: match.event.code,
          title: match.event.title,
          eventDate: match.event.eventDate,
          budget: match.event.budget,
        },
        participantStatuses,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/confirm/[token] error:", error);
    return NextResponse.json(
      { error: "Error al verificar tu invitación." },
      { status: 500 }
    );
  }
}

export async function POST(
  _request: Request,
  context: { params: Promise<{ token: string }> }
) {
  try {
    const { token: rawToken } = await context.params;
    const token = sanitizeToken(rawToken);
    if (token.length < 16) {
      return NextResponse.json(
        { error: "Enlace de confirmación inválido." },
        { status: 404 }
      );
    }

    const repo = getRepository();
    const match = await repo.confirmParticipantByToken(token);
    if (!match) {
      return NextResponse.json(
        { error: "No encontramos una invitación con este enlace." },
        { status: 404 }
      );
    }

    const allParticipants = await repo.listParticipants(match.event.id);
    const participantStatuses = allParticipants.map((p) => ({
      name: p.name,
      confirmed: Boolean(p.confirmedAt),
      confirmedAt: p.confirmedAt,
    }));

    return NextResponse.json(
      {
        ok: true,
        participantName: match.participant.name,
        confirmed: true,
        confirmedAt: match.participant.confirmedAt,
        event: {
          code: match.event.code,
          title: match.event.title,
          eventDate: match.event.eventDate,
          budget: match.event.budget,
        },
        participantStatuses,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("POST /api/confirm/[token] error:", error);
    return NextResponse.json(
      { error: "No pudimos registrar tu confirmación." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ code: string; participantId: string }> }
) {
  try {
    const { code: rawCode, participantId: rawId } = await context.params;
    const code = normalizeRoomCode(rawCode);
    const participantId = Number(rawId);

    if (!Number.isInteger(participantId) || participantId <= 0) {
      return NextResponse.json(
        { error: "Identificador de participante invalido." },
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

    if (event.status !== "DRAFT") {
      return NextResponse.json(
        { error: "El sorteo ya fue realizado y no se puede modificar." },
        { status: 409 }
      );
    }

    const removed = await repo.removeParticipant(event.id, participantId);
    if (!removed) {
      return NextResponse.json(
        { error: "Participante no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE participant error:", error);
    return NextResponse.json(
      { error: "No se pudo eliminar al participante." },
      { status: 500 }
    );
  }
}

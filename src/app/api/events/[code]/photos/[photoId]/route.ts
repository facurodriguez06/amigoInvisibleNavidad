import { NextResponse } from "next/server";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ code: string; photoId: string }> }
) {
  try {
    const { code: rawCode, photoId: rawPhotoId } = await context.params;
    const code = normalizeRoomCode(rawCode);
    const photoId = Number.parseInt(rawPhotoId, 10);

    if (!Number.isFinite(photoId) || photoId <= 0) {
      return NextResponse.json({ error: "Foto inválida." }, { status: 400 });
    }

    const repo = getRepository();
    const event = await repo.findEventByCode(code);
    if (!event) {
      return NextResponse.json(
        { error: "Sala no encontrada." },
        { status: 404 }
      );
    }

    const authenticated = await isOrganizerAuthenticated(
      event.code,
      event.organizerPinHash
    );
    if (!authenticated) {
      return NextResponse.json(
        { error: "Solo el anfitrión puede eliminar fotos." },
        { status: 401 }
      );
    }

    const removed = await repo.deletePhoto(event.id, photoId);
    if (!removed) {
      return NextResponse.json(
        { error: "Foto no encontrada." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/events/[code]/photos/[photoId] error:", error);
    return NextResponse.json(
      { error: "No pudimos eliminar la foto." },
      { status: 500 }
    );
  }
}

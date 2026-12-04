import { NextResponse } from "next/server";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";
import { buildLiveRoomSnapshot } from "@/lib/domain/live-room";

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
        { error: "No encontramos una sala con ese codigo." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const [isOrganizer, participants, assignments] = await Promise.all([
      isOrganizerAuthenticated(event.code, event.organizerPinHash),
      repo.listParticipants(event.id),
      event.status === "DRAFT"
        ? Promise.resolve([])
        : repo.listAssignmentsWithParticipants(event.id),
    ]);

    const snapshot = buildLiveRoomSnapshot({
      event,
      participants,
      assignments,
      isOrganizer,
    });

    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("GET /api/events/[code]/live error:", error);
    return NextResponse.json(
      { error: "No pudimos sincronizar la sala en vivo." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

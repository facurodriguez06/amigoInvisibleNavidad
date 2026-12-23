import { NextResponse } from "next/server";
import { z } from "zod";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";
import { pickAlternateDare, pickDaresForAssignments } from "@/lib/domain/dares";
import { buildLiveRoomSnapshot } from "@/lib/domain/live-room";

const COUNTDOWN_DURATION_MS = 2000;

const revealActionSchema = z.object({
  action: z.enum([
    "START",
    "REVEAL_CURRENT",
    "REROLL_DARE",
    "START_DARE_MEDIA",
    "STOP_DARE_MEDIA",
    "TOGGLE_MUSIC",
    "NEXT",
    "PREVIOUS",
    "FINISH",
    "RESET_LOBBY",
  ]),
});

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
        { error: "Solo el organizador puede controlar la revelación." },
        { status: 401 }
      );
    }

    if (event.status === "DRAFT") {
      return NextResponse.json(
        { error: "Primero debes realizar el sorteo desde el panel." },
        { status: 409 }
      );
    }

    const body: unknown = await request.json();
    const parsed = revealActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Acción de revelación inválida." },
        { status: 400 }
      );
    }

    const [participants, assignments] = await Promise.all([
      repo.listParticipants(event.id),
      repo.listAssignmentsWithParticipants(event.id),
    ]);

    const total = assignments.length;
    if (total === 0) {
      return NextResponse.json(
        { error: "No hay asignaciones para revelar." },
        { status: 409 }
      );
    }

    const action = parsed.data.action;

    if (action === "REROLL_DARE") {
      if (event.currentStepIndex >= 0 && event.currentStepIndex < total) {
        const current = assignments[event.currentStepIndex];
        const freshDare = pickAlternateDare(
          current.dareText,
          event.customDares
        );
        await repo.updateAssignmentDare(
          event.id,
          current.revealOrder,
          freshDare
        );
      }
      const updatedAssignments = await repo.listAssignmentsWithParticipants(
        event.id
      );
      const resetEvent = await repo.updateRevealState({
        eventId: event.id,
        status: event.status,
        currentStepIndex: event.currentStepIndex,
        revealPhase: event.revealPhase,
        revealAt: event.revealAt ? new Date(event.revealAt) : null,
        dareStartedAt: null,
      });
      const snapshot = buildLiveRoomSnapshot({
        event: resetEvent,
        participants,
        assignments: updatedAssignments,
        isOrganizer: true,
      });
      return NextResponse.json(snapshot, {
        headers: { "Cache-Control": "no-store" },
      });
    }

    let nextStatus = event.status;
    let nextIndex = event.currentStepIndex;
    let nextPhase = event.revealPhase;
    let nextRevealAt: Date | null = null;
    let nextDareStartedAt: Date | null = null;
    let nextMusicPlaying: boolean | undefined;
    let markRevealedOrder: number | undefined;

    let activeAssignments = assignments;

    switch (action) {
      case "TOGGLE_MUSIC": {
        nextRevealAt = event.revealAt ? new Date(event.revealAt) : null;
        nextDareStartedAt = event.dareStartedAt
          ? new Date(event.dareStartedAt)
          : null;
        nextMusicPlaying = !event.musicPlaying;
        break;
      }
      case "START_DARE_MEDIA": {
        nextRevealAt = event.revealAt ? new Date(event.revealAt) : null;
        nextDareStartedAt = new Date();
        break;
      }
      case "STOP_DARE_MEDIA": {
        nextRevealAt = event.revealAt ? new Date(event.revealAt) : null;
        nextDareStartedAt = null;
        break;
      }
      case "START": {
        nextStatus = "REVEALING";
        nextIndex = 0;
        nextPhase = "MYSTERY";
        nextRevealAt = null;
        // Reshuffle fresh random dares on every start/replay so the same dare never sticks at turn 1
        if (event.daresEnabled && total > 0) {
          const freshDares = pickDaresForAssignments(total, event.customDares);
          await Promise.all(
            assignments.map((item, idx) =>
              repo.updateAssignmentDare(event.id, item.revealOrder, freshDares[idx])
            )
          );
          activeAssignments = await repo.listAssignmentsWithParticipants(
            event.id
          );
        }
        break;
      }
      case "REVEAL_CURRENT": {
        if (nextIndex < 0) nextIndex = 0;
        if (nextIndex >= total) nextIndex = total - 1;
        nextStatus = "REVEALING";
        nextPhase = "COUNTDOWN";
        nextRevealAt = new Date(Date.now() + COUNTDOWN_DURATION_MS);
        markRevealedOrder = nextIndex;
        break;
      }
      case "NEXT": {
        if (nextIndex + 1 < total) {
          nextStatus = "REVEALING";
          nextIndex = nextIndex + 1;
          nextPhase = "MYSTERY";
          nextRevealAt = null;
        } else {
          nextStatus = "FINISHED";
          nextIndex = total - 1;
          nextPhase = "SUMMARY";
          nextRevealAt = null;
        }
        break;
      }
      case "PREVIOUS": {
        if (event.revealPhase === "SUMMARY") {
          nextStatus = "REVEALING";
          nextIndex = total - 1;
          nextPhase = "REVEALED";
          nextRevealAt = null;
        } else if (nextIndex > 0) {
          nextStatus = "REVEALING";
          nextIndex = nextIndex - 1;
          nextPhase = "REVEALED";
          nextRevealAt = null;
        } else {
          nextStatus = "DRAWN";
          nextIndex = -1;
          nextPhase = "LOBBY";
          nextRevealAt = null;
        }
        break;
      }
      case "FINISH": {
        nextStatus = "FINISHED";
        nextIndex = total - 1;
        nextPhase = "SUMMARY";
        nextRevealAt = null;
        break;
      }
      case "RESET_LOBBY": {
        nextStatus = "DRAWN";
        nextIndex = -1;
        nextPhase = "LOBBY";
        nextRevealAt = null;
        break;
      }
    }

    const updatedEvent = await repo.updateRevealState({
      eventId: event.id,
      status: nextStatus,
      currentStepIndex: nextIndex,
      revealPhase: nextPhase,
      revealAt: nextRevealAt,
      dareStartedAt: nextDareStartedAt,
      musicPlaying: nextMusicPlaying,
      markRevealedOrder,
    });

    const snapshot = buildLiveRoomSnapshot({
      event: updatedEvent,
      participants,
      assignments: activeAssignments,
      isOrganizer: true,
    });

    return NextResponse.json(snapshot, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    console.error("POST /api/events/[code]/reveal error:", error);
    return NextResponse.json(
      { error: "No se pudo actualizar la revelación." },
      { status: 500 }
    );
  }
}

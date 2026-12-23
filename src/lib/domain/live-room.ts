import { resolveEventStartAt } from "./schedule";
import type {
  AssignmentWithParticipants,
  EventRecord,
  LiveRoomSnapshot,
  ParticipantRecord,
  PublicRevealedPair,
  RevealPhase,
} from "./types";

/**
 * Projects the live room state safely without leaking unrevealed givers.
 * - During LOBBY or MYSTERY, giverName is strictly null.
 * - During COUNTDOWN (brief synchronized ~2s suspense after organizer clicks Reveal),
 *   only the active card's giverName is provided alongside revealAt so all devices
 *   unseal the envelope at the exact same millisecond with zero extra round-trip jitter.
 * - Future cards (revealOrder > currentStepIndex) are never exposed.
 */
export function buildLiveRoomSnapshot(params: {
  event: EventRecord;
  participants: readonly ParticipantRecord[];
  assignments: readonly AssignmentWithParticipants[];
  isOrganizer: boolean;
  serverNow?: Date;
}): LiveRoomSnapshot {
  const { event, participants, assignments, isOrganizer } = params;
  const now = params.serverNow ?? new Date();

  let effectivePhase: RevealPhase = event.revealPhase;
  if (
    effectivePhase === "COUNTDOWN" &&
    event.revealAt &&
    now.getTime() >= new Date(event.revealAt).getTime()
  ) {
    effectivePhase = "REVEALED";
  }

  const revealedPairs: PublicRevealedPair[] = [];

  if (effectivePhase === "SUMMARY") {
    for (const item of assignments) {
      revealedPairs.push({
        revealOrder: item.revealOrder,
        giverName: item.giver.name,
        receiverName: item.receiver.name,
      });
    }
  } else if (event.currentStepIndex >= 0) {
    for (const item of assignments) {
      const isPast = item.revealOrder < event.currentStepIndex;
      const isCurrentRevealed =
        item.revealOrder === event.currentStepIndex &&
        effectivePhase === "REVEALED";

      if (isPast || isCurrentRevealed) {
        revealedPairs.push({
          revealOrder: item.revealOrder,
          giverName: item.giver.name,
          receiverName: item.receiver.name,
        });
      }
    }
  }

  let currentCard: LiveRoomSnapshot["currentCard"] = null;
  if (
    event.currentStepIndex >= 0 &&
    event.currentStepIndex < assignments.length &&
    effectivePhase !== "LOBBY" &&
    effectivePhase !== "SUMMARY"
  ) {
    const active = assignments[event.currentStepIndex];
    const canExposeCurrentGiver =
      effectivePhase === "REVEALED" || effectivePhase === "COUNTDOWN";

    const dare =
      event.daresEnabled && active.dareText && active.dareCategory
        ? { category: active.dareCategory, text: active.dareText }
        : null;

    currentCard = {
      revealOrder: active.revealOrder,
      receiverName: active.receiver.name,
      giverName: canExposeCurrentGiver ? active.giver.name : null,
      dare,
    };
  }

  const participantStatuses = participants.map((p) => ({
    name: p.name,
    confirmed: Boolean(p.confirmedAt),
    confirmedAt: p.confirmedAt,
  }));
  const confirmedCount = participantStatuses.filter((p) => p.confirmed).length;

  const resolvedStartsAt = resolveEventStartAt(
    event.startsAt,
    event.eventDate,
    now
  ).toISOString();

  return {
    event: {
      code: event.code,
      title: event.title,
      budget: event.budget,
      eventDate: event.eventDate,
      startsAt: resolvedStartsAt,
      notes: event.notes,
      daresEnabled: event.daresEnabled,
      status: event.status,
      currentStepIndex: event.currentStepIndex,
      revealPhase: effectivePhase,
      revealAt: event.revealAt,
      dareStartedAt: event.dareStartedAt ?? null,
      musicPlaying: Boolean(event.musicPlaying),
      mediaState: event.mediaState ?? null,
      totalParticipants: participants.length,
      confirmedCount,
    },
    serverNow: now.toISOString(),
    isOrganizer,
    participantNames: participants.map((p) => p.name),
    participantStatuses,
    currentCard,
    revealedPairs,
  };
}

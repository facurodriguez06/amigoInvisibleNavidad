import { randomInt } from "node:crypto";

export interface DrawPair {
  giverId: number;
  receiverId: number;
  revealOrder: number;
}

export function cryptoShuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

function sattoloCycle(ids: readonly number[]): number[] {
  const result = [...ids];
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    const temp = result[i];
    result[i] = result[j];
    result[j] = temp;
  }
  return result;
}

/**
 * Generates a cryptographically random Secret Santa derangement where:
 * - No participant is assigned to themselves.
 * - Every participant gives exactly once and receives exactly once.
 * - Reveal order is independently shuffled so sequential turns do not leak the chain.
 */
export function generateSecretDraw(participantIds: readonly number[]): DrawPair[] {
  const uniqueIds = Array.from(new Set(participantIds));
  if (uniqueIds.length !== participantIds.length) {
    throw new Error("Duplicate participant IDs are not allowed in draw.");
  }
  if (uniqueIds.length < 3) {
    throw new Error("Se necesitan al menos 3 participantes para realizar el sorteo.");
  }

  let receivers: number[] | null = null;

  for (let attempt = 0; attempt < 128; attempt++) {
    const candidate = cryptoShuffle(uniqueIds);
    const isValidDerangement = candidate.every(
      (receiverId, idx) => receiverId !== uniqueIds[idx]
    );
    if (isValidDerangement) {
      receivers = candidate;
      break;
    }
  }

  if (!receivers) {
    receivers = sattoloCycle(uniqueIds);
  }

  const rawPairs = uniqueIds.map((giverId, idx) => ({
    giverId,
    receiverId: receivers[idx],
  }));

  const shuffledRevealOrder = cryptoShuffle(rawPairs);

  return shuffledRevealOrder.map((pair, index) => ({
    giverId: pair.giverId,
    receiverId: pair.receiverId,
    revealOrder: index,
  }));
}

import { describe, expect, it } from "vitest";
import { pickAlternateDare, pickDaresForAssignments } from "../dares";
import { cryptoShuffle, generateSecretDraw } from "../draw";
import { buildLiveRoomSnapshot } from "../live-room";
import type {
  AssignmentWithParticipants,
  EventRecord,
  ParticipantRecord,
} from "../types";

describe("generateSecretDraw", () => {
  it("throws when fewer than 3 participants are provided", () => {
    expect(() => generateSecretDraw([1, 2])).toThrow();
    expect(() => generateSecretDraw([])).toThrow();
  });

  it("throws on duplicate participant IDs", () => {
    expect(() => generateSecretDraw([1, 2, 2])).toThrow();
  });

  it("always generates a valid derangement with no self-gifting across 50 runs", () => {
    const ids = [10, 20, 30, 40, 50, 60];
    for (let run = 0; run < 50; run++) {
      const pairs = generateSecretDraw(ids);
      expect(pairs).toHaveLength(ids.length);

      const givers = new Set(pairs.map((p) => p.giverId));
      const receivers = new Set(pairs.map((p) => p.receiverId));
      const orders = new Set(pairs.map((p) => p.revealOrder));

      expect(givers.size).toBe(ids.length);
      expect(receivers.size).toBe(ids.length);
      expect(orders.size).toBe(ids.length);

      for (const pair of pairs) {
        expect(pair.giverId).not.toBe(pair.receiverId);
      }
    }
  });

  it("cryptoShuffle preserves every element and produces varied orders", () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const seenOrders = new Set<string>();

    for (let run = 0; run < 20; run++) {
      const shuffled = cryptoShuffle(input);
      expect(shuffled).toHaveLength(input.length);
      expect([...shuffled].sort((a, b) => a - b)).toEqual(input);
      seenOrders.add(shuffled.join(","));
    }

    expect(seenOrders.size).toBeGreaterThan(1);
    expect(input).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });
});

describe("Christmas dares deck", () => {
  it("prioritizes custom dares and fills the remaining slots", () => {
    const custom = ["Baila una chacarera navideña", "Imita al abuelo"];
    const picked = pickDaresForAssignments(5, custom);
    expect(picked).toHaveLength(5);
    const customPicked = picked.filter((d) => d.category === "PERSONALIZADA");
    expect(customPicked).toHaveLength(2);
  });

  it("returns a different dare when rerolling", () => {
    const first = pickDaresForAssignments(1, [])[0];
    const alt = pickAlternateDare(first.text, []);
    expect(alt.text).not.toBe(first.text);
  });
});

describe("buildLiveRoomSnapshot anti-spoiler rules", () => {
  const baseEvent: EventRecord = {
    id: 1,
    code: "NOEL-2026",
    title: "Navidad Familia",
    budget: "$25.000",
    eventDate: "24 de diciembre",
    startsAt: null,
    reminderSentAt: null,
    notes: null,
    organizerPinHash: "salt:hash",
    daresEnabled: true,
    customDares: [],
    status: "REVEALING",
    currentStepIndex: 0,
    revealPhase: "MYSTERY",
    revealAt: null,
    dareStartedAt: null,
    musicPlaying: false,
    mediaState: null,
    createdAt: "2026-12-03T12:00:00.000Z",
    drawnAt: "2026-12-03T12:05:00.000Z",
  };

  const participants: ParticipantRecord[] = [
    {
      id: 1,
      eventId: 1,
      name: "Facu",
      email: "facu@example.com",
      confirmToken: "tok-1",
      confirmedAt: "2026-12-03T13:00:00.000Z",
      emailStatus: "SENT",
      emailError: null,
      emailSentAt: null,
      createdAt: "2026-12-03T12:00:00.000Z",
    },
    {
      id: 2,
      eventId: 1,
      name: "Sofia",
      email: "sofia@example.com",
      confirmToken: "tok-2",
      confirmedAt: null,
      emailStatus: "SENT",
      emailError: null,
      emailSentAt: null,
      createdAt: "2026-12-03T12:00:00.000Z",
    },
    {
      id: 3,
      eventId: 1,
      name: "Mateo",
      email: "mateo@example.com",
      confirmToken: "tok-3",
      confirmedAt: null,
      emailStatus: "SENT",
      emailError: null,
      emailSentAt: null,
      createdAt: "2026-12-03T12:00:00.000Z",
    },
  ];

  const assignments: AssignmentWithParticipants[] = [
    {
      id: 10,
      revealOrder: 0,
      dareCategory: "BAILE",
      dareText: "Baila 10 segundos",
      revealedAt: null,
      giver: { id: 1, name: "Facu", email: "facu@example.com" },
      receiver: { id: 2, name: "Sofia", email: "sofia@example.com" },
    },
    {
      id: 11,
      revealOrder: 1,
      dareCategory: "BRINDIS",
      dareText: "Haz un brindis rimado",
      revealedAt: null,
      giver: { id: 2, name: "Sofia", email: "sofia@example.com" },
      receiver: { id: 3, name: "Mateo", email: "mateo@example.com" },
    },
    {
      id: 12,
      revealOrder: 2,
      dareCategory: "ANECDOTA",
      dareText: "Cuenta una anécdota",
      revealedAt: null,
      giver: { id: 3, name: "Mateo", email: "mateo@example.com" },
      receiver: { id: 1, name: "Facu", email: "facu@example.com" },
    },
  ];

  it("hides giverName during MYSTERY phase while exposing the active dare", () => {
    const snapshot = buildLiveRoomSnapshot({
      event: baseEvent,
      participants,
      assignments,
      isOrganizer: true,
    });

    expect(snapshot.currentCard).toEqual({
      revealOrder: 0,
      receiverName: "Sofia",
      giverName: null,
      dare: {
        category: "BAILE",
        text: "Baila 10 segundos",
      },
    });
    expect(snapshot.revealedPairs).toHaveLength(0);
  });

  it("omits dare when daresEnabled is false", () => {
    const snapshot = buildLiveRoomSnapshot({
      event: { ...baseEvent, daresEnabled: false },
      participants,
      assignments,
      isOrganizer: false,
    });

    expect(snapshot.currentCard?.dare).toBeNull();
  });

  it("transitions COUNTDOWN to REVEALED once serverNow passes revealAt", () => {
    const snapshot = buildLiveRoomSnapshot({
      event: {
        ...baseEvent,
        revealPhase: "COUNTDOWN",
        revealAt: "2026-12-24T23:59:58.000Z",
      },
      participants,
      assignments,
      isOrganizer: false,
      serverNow: new Date("2026-12-25T00:00:00.000Z"),
    });

    expect(snapshot.event.revealPhase).toBe("REVEALED");
    expect(snapshot.currentCard?.giverName).toBe("Facu");
    expect(snapshot.revealedPairs).toEqual([
      { revealOrder: 0, giverName: "Facu", receiverName: "Sofia" },
    ]);
  });

  it("exposes all pairs in SUMMARY phase", () => {
    const snapshot = buildLiveRoomSnapshot({
      event: {
        ...baseEvent,
        status: "FINISHED",
        currentStepIndex: 2,
        revealPhase: "SUMMARY",
      },
      participants,
      assignments,
      isOrganizer: false,
    });

    expect(snapshot.revealedPairs).toHaveLength(3);
    expect(snapshot.currentCard).toBeNull();
  });
});

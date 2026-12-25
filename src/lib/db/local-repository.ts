import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DareItem } from "@/lib/domain/dares";
import type {
  AssignmentRecord,
  AssignmentWithParticipants,
  EmailStatus,
  EventRecord,
  ParticipantRecord,
  RoomPhotoRecord,
} from "@/lib/domain/types";
import type {
  AddParticipantInput,
  AddRoomPhotoInput,
  CreateEventInput,
  DrawPairWithDare,
  SecretSantaRepository,
  UpdateRevealStateInput,
} from "./repository";

interface LocalStoreData {
  nextEventId: number;
  nextParticipantId: number;
  nextAssignmentId: number;
  nextPhotoId?: number;
  events: EventRecord[];
  participants: ParticipantRecord[];
  assignments: AssignmentRecord[];
  photos?: RoomPhotoRecord[];
}

const DEFAULT_STORE: LocalStoreData = {
  nextEventId: 1,
  nextParticipantId: 1,
  nextAssignmentId: 1,
  nextPhotoId: 1,
  events: [],
  participants: [],
  assignments: [],
  photos: [],
};

export class LocalFileSecretSantaRepository implements SecretSantaRepository {
  private readonly filePath: string;

  constructor(customPath?: string) {
    this.filePath =
      customPath ??
      path.join(process.cwd(), ".local-data", "store.json");
  }

  private readStore(): LocalStoreData {
    try {
      const raw = readFileSync(this.filePath, "utf8");
      return JSON.parse(raw) as LocalStoreData;
    } catch {
      return structuredClone(DEFAULT_STORE);
    }
  }

  private writeStore(data: LocalStoreData): void {
    mkdirSync(path.dirname(this.filePath), { recursive: true });
    writeFileSync(this.filePath, JSON.stringify(data, null, 2), "utf8");
  }

  async createEvent(input: CreateEventInput): Promise<EventRecord> {
    const store = this.readStore();
    if (store.events.some((e) => e.code === input.code)) {
      throw new Error("DUPLICATE_CODE");
    }

    const record: EventRecord = {
      id: store.nextEventId++,
      code: input.code,
      title: input.title,
      budget: input.budget,
      eventDate: input.eventDate,
      startsAt: input.startsAt ? input.startsAt.toISOString() : null,
      reminderSentAt: null,
      notes: input.notes,
      organizerPinHash: input.organizerPinHash,
      daresEnabled: input.daresEnabled ?? true,
      customDares: [],
      status: "DRAFT",
      currentStepIndex: -1,
      revealPhase: "LOBBY",
      revealAt: null,
      dareStartedAt: null,
      musicPlaying: false,
      mediaState: null,
      createdAt: new Date().toISOString(),
      drawnAt: null,
    };

    store.events.push(record);
    this.writeStore(store);
    return record;
  }

  async findEventByCode(code: string): Promise<EventRecord | null> {
    const store = this.readStore();
    const found = store.events.find((e) => e.code === code);
    if (!found) return null;
    return {
      ...found,
      startsAt: found.startsAt ?? null,
      reminderSentAt: found.reminderSentAt ?? null,
      dareStartedAt: found.dareStartedAt ?? null,
      musicPlaying: Boolean(found.musicPlaying),
      mediaState: found.mediaState ?? null,
      daresEnabled: found.daresEnabled ?? true,
      customDares: Array.isArray(found.customDares) ? found.customDares : [],
    };
  }

  async updateEventDareSettings(
    eventId: number,
    daresEnabled: boolean,
    customDares: string[]
  ): Promise<EventRecord> {
    const store = this.readStore();
    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }
    event.daresEnabled = daresEnabled;
    event.customDares = customDares;
    this.writeStore(store);
    return event;
  }

  async updateEventSchedule(
    eventId: number,
    startsAt: Date | null,
    eventDate?: string | null
  ): Promise<EventRecord> {
    const store = this.readStore();
    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }
    event.startsAt = startsAt ? startsAt.toISOString() : null;
    if (eventDate !== undefined) {
      event.eventDate = eventDate;
    }
    this.writeStore(store);
    return event;
  }

  async listDrawnEventsPendingReminder(): Promise<EventRecord[]> {
    const store = this.readStore();
    return store.events.filter(
      (e) => e.status === "DRAWN" && !e.reminderSentAt
    );
  }

  async markEventReminderSent(eventId: number): Promise<EventRecord> {
    const store = this.readStore();
    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }
    event.reminderSentAt = new Date().toISOString();
    this.writeStore(store);
    return event;
  }

  async listParticipants(eventId: number): Promise<ParticipantRecord[]> {
    const store = this.readStore();
    return store.participants
      .filter((p) => p.eventId === eventId)
      .map((p) => ({
        ...p,
        confirmToken: p.confirmToken ?? null,
        confirmedAt: p.confirmedAt ?? null,
      }))
      .sort((a, b) => a.id - b.id);
  }

  async addParticipant(input: AddParticipantInput): Promise<ParticipantRecord> {
    const store = this.readStore();
    const normalizedEmail = input.email.toLowerCase();
    const exists = store.participants.some(
      (p) =>
        p.eventId === input.eventId &&
        p.email.toLowerCase() === normalizedEmail
    );
    if (exists) {
      const duplicateErr = new Error("DUPLICATE_EMAIL");
      (duplicateErr as Error & { code?: string }).code = "23505";
      throw duplicateErr;
    }

    const record: ParticipantRecord = {
      id: store.nextParticipantId++,
      eventId: input.eventId,
      name: input.name,
      email: normalizedEmail,
      confirmToken: randomBytes(20).toString("hex"),
      confirmedAt: null,
      emailStatus: "PENDING",
      emailError: null,
      emailSentAt: null,
      createdAt: new Date().toISOString(),
    };
    store.participants.push(record);
    this.writeStore(store);
    return record;
  }

  async ensureParticipantConfirmToken(participantId: number): Promise<string> {
    const store = this.readStore();
    const target = store.participants.find((p) => p.id === participantId);
    if (!target) {
      throw new Error("PARTICIPANT_NOT_FOUND");
    }
    if (target.confirmToken) return target.confirmToken;
    target.confirmToken = randomBytes(20).toString("hex");
    this.writeStore(store);
    return target.confirmToken;
  }

  async findParticipantByConfirmToken(
    token: string
  ): Promise<{ participant: ParticipantRecord; event: EventRecord } | null> {
    const store = this.readStore();
    const p = store.participants.find((item) => item.confirmToken === token);
    if (!p) return null;
    const e = store.events.find((item) => item.id === p.eventId);
    if (!e) return null;
    return {
      participant: {
        ...p,
        confirmToken: p.confirmToken ?? null,
        confirmedAt: p.confirmedAt ?? null,
      },
      event: {
        ...e,
        daresEnabled: e.daresEnabled ?? true,
        customDares: Array.isArray(e.customDares) ? e.customDares : [],
      },
    };
  }

  async confirmParticipantByToken(
    token: string
  ): Promise<{ participant: ParticipantRecord; event: EventRecord } | null> {
    const store = this.readStore();
    const p = store.participants.find((item) => item.confirmToken === token);
    if (!p) return null;
    const e = store.events.find((item) => item.id === p.eventId);
    if (!e) return null;

    if (!p.confirmedAt) {
      p.confirmedAt = new Date().toISOString();
      this.writeStore(store);
    }

    return {
      participant: {
        ...p,
        confirmToken: p.confirmToken ?? null,
        confirmedAt: p.confirmedAt ?? null,
      },
      event: {
        ...e,
        daresEnabled: e.daresEnabled ?? true,
        customDares: Array.isArray(e.customDares) ? e.customDares : [],
      },
    };
  }

  async removeParticipant(
    eventId: number,
    participantId: number
  ): Promise<boolean> {
    const store = this.readStore();
    const prevLength = store.participants.length;
    store.participants = store.participants.filter(
      (p) => !(p.eventId === eventId && p.id === participantId)
    );
    if (store.participants.length === prevLength) return false;
    this.writeStore(store);
    return true;
  }

  async saveDrawAssignments(
    eventId: number,
    pairs: readonly DrawPairWithDare[]
  ): Promise<EventRecord> {
    const store = this.readStore();
    const event = store.events.find((e) => e.id === eventId);
    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    store.assignments = store.assignments.filter((a) => a.eventId !== eventId);
    for (const pair of pairs) {
      store.assignments.push({
        id: store.nextAssignmentId++,
        eventId,
        giverId: pair.giverId,
        receiverId: pair.receiverId,
        revealOrder: pair.revealOrder,
        dareCategory: pair.dare.category,
        dareText: pair.dare.text,
        revealedAt: null,
      });
    }

    event.status = "DRAWN";
    event.revealPhase = "LOBBY";
    event.currentStepIndex = -1;
    event.revealAt = null;
    event.drawnAt = new Date().toISOString();

    this.writeStore(store);
    return event;
  }

  async updateAssignmentDare(
    eventId: number,
    revealOrder: number,
    dare: DareItem
  ): Promise<void> {
    const store = this.readStore();
    const target = store.assignments.find(
      (a) => a.eventId === eventId && a.revealOrder === revealOrder
    );
    if (!target) return;
    target.dareCategory = dare.category;
    target.dareText = dare.text;
    this.writeStore(store);
  }

  async updateAssignmentRevealOrders(
    eventId: number,
    orderedAssignmentIds: readonly number[]
  ): Promise<void> {
    if (orderedAssignmentIds.length === 0) return;
    const store = this.readStore();
    const orderById = new Map<number, number>();
    orderedAssignmentIds.forEach((id, index) => {
      orderById.set(id, index);
    });
    for (const assignment of store.assignments) {
      if (assignment.eventId !== eventId) continue;
      const nextOrder = orderById.get(assignment.id);
      if (typeof nextOrder === "number") {
        assignment.revealOrder = nextOrder;
      }
    }
    this.writeStore(store);
  }

  async listAssignmentsWithParticipants(
    eventId: number
  ): Promise<AssignmentWithParticipants[]> {
    const store = this.readStore();
    const eventParticipants = store.participants.filter(
      (p) => p.eventId === eventId
    );
    const byId = new Map(eventParticipants.map((p) => [p.id, p]));

    return store.assignments
      .filter((a) => a.eventId === eventId)
      .sort((a, b) => a.revealOrder - b.revealOrder)
      .map((a) => {
        const giver = byId.get(a.giverId);
        const receiver = byId.get(a.receiverId);
        if (!giver || !receiver) {
          throw new Error("Assignment references missing participant.");
        }
        return {
          id: a.id,
          revealOrder: a.revealOrder,
          dareCategory: a.dareCategory ?? null,
          dareText: a.dareText ?? null,
          revealedAt: a.revealedAt,
          giver: { id: giver.id, name: giver.name, email: giver.email },
          receiver: {
            id: receiver.id,
            name: receiver.name,
            email: receiver.email,
          },
        };
      });
  }

  async updateParticipantEmailStatus(
    participantId: number,
    status: EmailStatus,
    errorMessage: string | null
  ): Promise<void> {
    const store = this.readStore();
    const target = store.participants.find((p) => p.id === participantId);
    if (!target) return;
    target.emailStatus = status;
    target.emailError = errorMessage;
    target.emailSentAt =
      status === "SENT" || status === "SIMULATED"
        ? new Date().toISOString()
        : null;
    this.writeStore(store);
  }

  async updateRevealState(input: UpdateRevealStateInput): Promise<EventRecord> {
    const store = this.readStore();
    const event = store.events.find((e) => e.id === input.eventId);
    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    event.status = input.status;
    event.currentStepIndex = input.currentStepIndex;
    event.revealPhase = input.revealPhase;
    event.revealAt = input.revealAt ? input.revealAt.toISOString() : null;
    event.dareStartedAt = input.dareStartedAt
      ? input.dareStartedAt.toISOString()
      : null;
    if (input.musicPlaying !== undefined) {
      event.musicPlaying = input.musicPlaying;
    }
    if (input.mediaState !== undefined) {
      event.mediaState = input.mediaState;
    }

    if (typeof input.markRevealedOrder === "number") {
      const assignment = store.assignments.find(
        (a) =>
          a.eventId === input.eventId &&
          a.revealOrder === input.markRevealedOrder
      );
      if (assignment) {
        assignment.revealedAt = new Date().toISOString();
      }
    }

    this.writeStore(store);
    return event;
  }

  async listPhotos(eventId: number): Promise<RoomPhotoRecord[]> {
    const store = this.readStore();
    return (store.photos ?? [])
      .filter((p) => p.eventId === eventId)
      .sort((a, b) => a.id - b.id);
  }

  async addPhoto(input: AddRoomPhotoInput): Promise<RoomPhotoRecord> {
    const store = this.readStore();
    if (!store.photos) store.photos = [];
    if (!store.nextPhotoId) store.nextPhotoId = 1;

    const record: RoomPhotoRecord = {
      id: store.nextPhotoId++,
      eventId: input.eventId,
      authorName: input.authorName,
      caption: input.caption,
      imageDataUrl: input.imageDataUrl,
      createdAt: new Date().toISOString(),
    };
    store.photos.push(record);
    this.writeStore(store);
    return record;
  }

  async deletePhoto(eventId: number, photoId: number): Promise<boolean> {
    const store = this.readStore();
    if (!store.photos) return false;
    const before = store.photos.length;
    store.photos = store.photos.filter(
      (p) => !(p.eventId === eventId && p.id === photoId)
    );
    const removed = store.photos.length < before;
    if (removed) this.writeStore(store);
    return removed;
  }
}

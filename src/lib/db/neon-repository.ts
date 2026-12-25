import { randomBytes } from "node:crypto";
import { neon } from "@neondatabase/serverless";
import { and, asc, eq, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/neon-http";
import type { DareCategory, DareItem } from "@/lib/domain/dares";
import type {
  AssignmentWithParticipants,
  EmailStatus,
  EventRecord,
  EventStatus,
  ParticipantRecord,
  RevealPhase,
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
import { assignments, events, participants, roomPhotos } from "./schema";

let schemaEnsured = false;

function toEventRecord(row: typeof events.$inferSelect): EventRecord {
  return {
    id: row.id,
    code: row.code,
    title: row.title,
    budget: row.budget,
    eventDate: row.eventDate,
    startsAt: row.startsAt ? row.startsAt.toISOString() : null,
    reminderSentAt: row.reminderSentAt
      ? row.reminderSentAt.toISOString()
      : null,
    notes: row.notes,
    organizerPinHash: row.organizerPinHash,
    daresEnabled: row.daresEnabled,
    customDares: Array.isArray(row.customDares) ? row.customDares : [],
    status: row.status as EventStatus,
    currentStepIndex: row.currentStepIndex,
    revealPhase: row.revealPhase as RevealPhase,
    revealAt: row.revealAt ? row.revealAt.toISOString() : null,
    dareStartedAt: row.dareStartedAt ? row.dareStartedAt.toISOString() : null,
    musicPlaying: Boolean(row.musicPlaying),
    mediaState: row.mediaState ?? null,
    createdAt: row.createdAt.toISOString(),
    drawnAt: row.drawnAt ? row.drawnAt.toISOString() : null,
  };
}

function toParticipantRecord(
  row: typeof participants.$inferSelect
): ParticipantRecord {
  return {
    id: row.id,
    eventId: row.eventId,
    name: row.name,
    email: row.email,
    confirmToken: row.confirmToken ?? null,
    confirmedAt: row.confirmedAt ? row.confirmedAt.toISOString() : null,
    emailStatus: row.emailStatus as EmailStatus,
    emailError: row.emailError,
    emailSentAt: row.emailSentAt ? row.emailSentAt.toISOString() : null,
    createdAt: row.createdAt.toISOString(),
  };
}

export class NeonSecretSantaRepository implements SecretSantaRepository {
  private readonly sqlClient;
  private readonly db;

  constructor(databaseUrl: string) {
    this.sqlClient = neon(databaseUrl);
    this.db = drizzle(this.sqlClient);
  }

  private async ensureSchema(): Promise<void> {
    if (schemaEnsured) return;

    await this.sqlClient`
      CREATE TABLE IF NOT EXISTS events (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        code TEXT NOT NULL,
        title TEXT NOT NULL,
        budget TEXT,
        event_date TEXT,
        notes TEXT,
        organizer_pin_hash TEXT NOT NULL,
        dares_enabled BOOLEAN NOT NULL DEFAULT true,
        custom_dares JSONB NOT NULL DEFAULT '[]'::jsonb,
        status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'DRAWN', 'REVEALING', 'FINISHED')),
        current_step_index INTEGER NOT NULL DEFAULT -1,
        reveal_phase TEXT NOT NULL DEFAULT 'LOBBY' CHECK (reveal_phase IN ('LOBBY', 'MYSTERY', 'COUNTDOWN', 'REVEALED', 'SUMMARY')),
        reveal_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        drawn_at TIMESTAMPTZ
      )
    `;
    await this.sqlClient`ALTER TABLE events ADD COLUMN IF NOT EXISTS dares_enabled BOOLEAN NOT NULL DEFAULT true`;
    await this.sqlClient`ALTER TABLE events ADD COLUMN IF NOT EXISTS custom_dares JSONB NOT NULL DEFAULT '[]'::jsonb`;
    await this.sqlClient`ALTER TABLE events ADD COLUMN IF NOT EXISTS starts_at TIMESTAMPTZ`;
    await this.sqlClient`ALTER TABLE events ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMPTZ`;
    await this.sqlClient`ALTER TABLE events ADD COLUMN IF NOT EXISTS dare_started_at TIMESTAMPTZ`;
    await this.sqlClient`ALTER TABLE events ADD COLUMN IF NOT EXISTS music_playing BOOLEAN NOT NULL DEFAULT false`;
    await this.sqlClient`ALTER TABLE events ADD COLUMN IF NOT EXISTS media_state JSONB`;
    await this.sqlClient`CREATE UNIQUE INDEX IF NOT EXISTS events_code_unique ON events (code)`;

    await this.sqlClient`
      CREATE TABLE IF NOT EXISTS participants (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        email_status TEXT NOT NULL DEFAULT 'PENDING' CHECK (email_status IN ('PENDING', 'SENT', 'FAILED', 'SIMULATED')),
        email_error TEXT,
        email_sent_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    await this.sqlClient`CREATE INDEX IF NOT EXISTS participants_event_id_idx ON participants (event_id)`;
    await this.sqlClient`CREATE UNIQUE INDEX IF NOT EXISTS participants_event_email_lower_unique ON participants (event_id, LOWER(email))`;
    await this.sqlClient`ALTER TABLE participants ADD COLUMN IF NOT EXISTS confirm_token TEXT`;
    await this.sqlClient`ALTER TABLE participants ADD COLUMN IF NOT EXISTS confirmed_at TIMESTAMPTZ`;
    await this.sqlClient`CREATE UNIQUE INDEX IF NOT EXISTS participants_confirm_token_unique ON participants (confirm_token)`;

    await this.sqlClient`
      CREATE TABLE IF NOT EXISTS assignments (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        giver_id BIGINT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
        receiver_id BIGINT NOT NULL REFERENCES participants(id) ON DELETE CASCADE,
        reveal_order INTEGER NOT NULL,
        dare_category TEXT,
        dare_text TEXT,
        revealed_at TIMESTAMPTZ,
        CHECK (giver_id <> receiver_id)
      )
    `;
    await this.sqlClient`ALTER TABLE assignments ADD COLUMN IF NOT EXISTS dare_category TEXT`;
    await this.sqlClient`ALTER TABLE assignments ADD COLUMN IF NOT EXISTS dare_text TEXT`;
    await this.sqlClient`CREATE INDEX IF NOT EXISTS assignments_event_id_idx ON assignments (event_id)`;
    await this.sqlClient`CREATE INDEX IF NOT EXISTS assignments_giver_id_idx ON assignments (giver_id)`;
    await this.sqlClient`CREATE INDEX IF NOT EXISTS assignments_receiver_id_idx ON assignments (receiver_id)`;
    await this.sqlClient`CREATE UNIQUE INDEX IF NOT EXISTS assignments_event_giver_unique ON assignments (event_id, giver_id)`;
    await this.sqlClient`CREATE UNIQUE INDEX IF NOT EXISTS assignments_event_receiver_unique ON assignments (event_id, receiver_id)`;
    await this.sqlClient`CREATE UNIQUE INDEX IF NOT EXISTS assignments_event_order_unique ON assignments (event_id, reveal_order)`;

    await this.sqlClient`
      CREATE TABLE IF NOT EXISTS room_photos (
        id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
        event_id BIGINT NOT NULL REFERENCES events(id) ON DELETE CASCADE,
        author_name TEXT NOT NULL,
        caption TEXT,
        image_data_url TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `;
    await this.sqlClient`CREATE INDEX IF NOT EXISTS room_photos_event_id_idx ON room_photos (event_id)`;

    schemaEnsured = true;
  }

  async createEvent(input: CreateEventInput): Promise<EventRecord> {
    await this.ensureSchema();
    const [row] = await this.db
      .insert(events)
      .values({
        code: input.code,
        title: input.title,
        budget: input.budget,
        eventDate: input.eventDate,
        startsAt: input.startsAt ?? null,
        notes: input.notes,
        organizerPinHash: input.organizerPinHash,
        daresEnabled: input.daresEnabled ?? true,
      })
      .returning();
    return toEventRecord(row);
  }

  async findEventByCode(code: string): Promise<EventRecord | null> {
    await this.ensureSchema();
    const [row] = await this.db
      .select()
      .from(events)
      .where(eq(events.code, code))
      .limit(1);
    return row ? toEventRecord(row) : null;
  }

  async updateEventDareSettings(
    eventId: number,
    daresEnabled: boolean,
    customDares: string[]
  ): Promise<EventRecord> {
    await this.ensureSchema();
    const [row] = await this.db
      .update(events)
      .set({
        daresEnabled,
        customDares,
      })
      .where(eq(events.id, eventId))
      .returning();
    return toEventRecord(row);
  }

  async updateEventSchedule(
    eventId: number,
    startsAt: Date | null,
    eventDate?: string | null
  ): Promise<EventRecord> {
    await this.ensureSchema();
    const values: { startsAt: Date | null; eventDate?: string | null } = {
      startsAt,
    };
    if (eventDate !== undefined) {
      values.eventDate = eventDate;
    }
    const [updated] = await this.db
      .update(events)
      .set(values)
      .where(eq(events.id, eventId))
      .returning();
    return toEventRecord(updated);
  }

  async listDrawnEventsPendingReminder(): Promise<EventRecord[]> {
    await this.ensureSchema();
    const rows = await this.db
      .select()
      .from(events)
      .where(and(eq(events.status, "DRAWN"), isNull(events.reminderSentAt)));
    return rows.map(toEventRecord);
  }

  async markEventReminderSent(eventId: number): Promise<EventRecord> {
    await this.ensureSchema();
    const [updated] = await this.db
      .update(events)
      .set({ reminderSentAt: new Date() })
      .where(eq(events.id, eventId))
      .returning();
    return toEventRecord(updated);
  }

  async listParticipants(eventId: number): Promise<ParticipantRecord[]> {
    await this.ensureSchema();
    const rows = await this.db
      .select()
      .from(participants)
      .where(eq(participants.eventId, eventId))
      .orderBy(asc(participants.createdAt), asc(participants.id));
    return rows.map(toParticipantRecord);
  }

  async addParticipant(input: AddParticipantInput): Promise<ParticipantRecord> {
    await this.ensureSchema();
    const token = randomBytes(20).toString("hex");
    const [row] = await this.db
      .insert(participants)
      .values({
        eventId: input.eventId,
        name: input.name,
        email: input.email.toLowerCase(),
        confirmToken: token,
      })
      .returning();
    return toParticipantRecord(row);
  }

  async ensureParticipantConfirmToken(participantId: number): Promise<string> {
    await this.ensureSchema();
    const [existing] = await this.db
      .select({ confirmToken: participants.confirmToken })
      .from(participants)
      .where(eq(participants.id, participantId))
      .limit(1);

    if (existing?.confirmToken) {
      return existing.confirmToken;
    }

    const token = randomBytes(20).toString("hex");
    await this.db
      .update(participants)
      .set({ confirmToken: token })
      .where(eq(participants.id, participantId));
    return token;
  }

  async findParticipantByConfirmToken(
    token: string
  ): Promise<{ participant: ParticipantRecord; event: EventRecord } | null> {
    await this.ensureSchema();
    const [pRow] = await this.db
      .select()
      .from(participants)
      .where(eq(participants.confirmToken, token))
      .limit(1);
    if (!pRow) return null;

    const [eRow] = await this.db
      .select()
      .from(events)
      .where(eq(events.id, pRow.eventId))
      .limit(1);
    if (!eRow) return null;

    return {
      participant: toParticipantRecord(pRow),
      event: toEventRecord(eRow),
    };
  }

  async confirmParticipantByToken(
    token: string
  ): Promise<{ participant: ParticipantRecord; event: EventRecord } | null> {
    await this.ensureSchema();
    const found = await this.findParticipantByConfirmToken(token);
    if (!found) return null;

    if (found.participant.confirmedAt) {
      return found;
    }

    const [updated] = await this.db
      .update(participants)
      .set({ confirmedAt: new Date() })
      .where(eq(participants.id, found.participant.id))
      .returning();

    return {
      participant: toParticipantRecord(updated),
      event: found.event,
    };
  }

  async removeParticipant(
    eventId: number,
    participantId: number
  ): Promise<boolean> {
    await this.ensureSchema();
    const deleted = await this.db
      .delete(participants)
      .where(
        and(
          eq(participants.eventId, eventId),
          eq(participants.id, participantId)
        )
      )
      .returning({ id: participants.id });
    return deleted.length > 0;
  }

  async saveDrawAssignments(
    eventId: number,
    pairs: readonly DrawPairWithDare[]
  ): Promise<EventRecord> {
    await this.ensureSchema();

    const now = new Date();
    const batchResults = await this.db.batch([
      this.db.delete(assignments).where(eq(assignments.eventId, eventId)),
      this.db.insert(assignments).values(
        pairs.map((pair) => ({
          eventId,
          giverId: pair.giverId,
          receiverId: pair.receiverId,
          revealOrder: pair.revealOrder,
          dareCategory: pair.dare.category,
          dareText: pair.dare.text,
        }))
      ),
      this.db
        .update(events)
        .set({
          status: "DRAWN",
          revealPhase: "LOBBY",
          currentStepIndex: -1,
          revealAt: null,
          drawnAt: now,
        })
        .where(eq(events.id, eventId))
        .returning(),
    ]);

    const updatedRows = batchResults[2];
    return toEventRecord(updatedRows[0]);
  }

  async updateAssignmentDare(
    eventId: number,
    revealOrder: number,
    dare: DareItem
  ): Promise<void> {
    await this.ensureSchema();
    await this.db
      .update(assignments)
      .set({
        dareCategory: dare.category,
        dareText: dare.text,
      })
      .where(
        and(
          eq(assignments.eventId, eventId),
          eq(assignments.revealOrder, revealOrder)
        )
      );
  }

  async updateAssignmentRevealOrders(
    eventId: number,
    orderedAssignmentIds: readonly number[]
  ): Promise<void> {
    if (orderedAssignmentIds.length === 0) return;
    await this.ensureSchema();

    // Offset all reveal_order values first so swaps never collide with assignments_event_order_unique
    const offsetQuery = this.db
      .update(assignments)
      .set({ revealOrder: sql`${assignments.revealOrder} + 100000` })
      .where(eq(assignments.eventId, eventId));

    const updateQueries = orderedAssignmentIds.map((assignmentId, index) =>
      this.db
        .update(assignments)
        .set({ revealOrder: index })
        .where(
          and(
            eq(assignments.eventId, eventId),
            eq(assignments.id, assignmentId)
          )
        )
    );

    await this.db.batch([offsetQuery, ...updateQueries]);
  }

  async listAssignmentsWithParticipants(
    eventId: number
  ): Promise<AssignmentWithParticipants[]> {
    await this.ensureSchema();
    const [allParticipants, allAssignments] = await Promise.all([
      this.listParticipants(eventId),
      this.db
        .select()
        .from(assignments)
        .where(eq(assignments.eventId, eventId))
        .orderBy(asc(assignments.revealOrder)),
    ]);

    const participantById = new Map(allParticipants.map((p) => [p.id, p]));

    return allAssignments.map((row) => {
      const giver = participantById.get(row.giverId);
      const receiver = participantById.get(row.receiverId);
      if (!giver || !receiver) {
        throw new Error("Assignment references missing participant.");
      }
      return {
        id: row.id,
        revealOrder: row.revealOrder,
        dareCategory: (row.dareCategory as DareCategory | null) ?? null,
        dareText: row.dareText ?? null,
        revealedAt: row.revealedAt ? row.revealedAt.toISOString() : null,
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
    await this.ensureSchema();
    await this.db
      .update(participants)
      .set({
        emailStatus: status,
        emailError: errorMessage,
        emailSentAt:
          status === "SENT" || status === "SIMULATED" ? new Date() : null,
      })
      .where(eq(participants.id, participantId));
  }

  async updateRevealState(input: UpdateRevealStateInput): Promise<EventRecord> {
    await this.ensureSchema();

    const queries = [
      this.db
        .update(events)
        .set({
          status: input.status,
          currentStepIndex: input.currentStepIndex,
          revealPhase: input.revealPhase,
          revealAt: input.revealAt,
          dareStartedAt: input.dareStartedAt ?? null,
          ...(input.musicPlaying !== undefined
            ? { musicPlaying: input.musicPlaying }
            : {}),
          ...(input.mediaState !== undefined
            ? { mediaState: input.mediaState }
            : {}),
        })
        .where(eq(events.id, input.eventId))
        .returning(),
    ] as const;

    if (typeof input.markRevealedOrder === "number") {
      const [updatedRows] = await this.db.batch([
        queries[0],
        this.db
          .update(assignments)
          .set({ revealedAt: new Date() })
          .where(
            and(
              eq(assignments.eventId, input.eventId),
              eq(assignments.revealOrder, input.markRevealedOrder)
            )
          ),
      ]);
      return toEventRecord(updatedRows[0]);
    }

    const [updated] = await queries[0];
    return toEventRecord(updated);
  }

  async listPhotos(eventId: number): Promise<RoomPhotoRecord[]> {
    await this.ensureSchema();
    const rows = await this.db
      .select()
      .from(roomPhotos)
      .where(eq(roomPhotos.eventId, eventId))
      .orderBy(asc(roomPhotos.id));

    return rows.map((row) => ({
      id: row.id,
      eventId: row.eventId,
      authorName: row.authorName,
      caption: row.caption ?? null,
      imageDataUrl: row.imageDataUrl,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  async addPhoto(input: AddRoomPhotoInput): Promise<RoomPhotoRecord> {
    await this.ensureSchema();
    const [row] = await this.db
      .insert(roomPhotos)
      .values({
        eventId: input.eventId,
        authorName: input.authorName,
        caption: input.caption,
        imageDataUrl: input.imageDataUrl,
      })
      .returning();

    return {
      id: row.id,
      eventId: row.eventId,
      authorName: row.authorName,
      caption: row.caption ?? null,
      imageDataUrl: row.imageDataUrl,
      createdAt: row.createdAt.toISOString(),
    };
  }

  async deletePhoto(eventId: number, photoId: number): Promise<boolean> {
    await this.ensureSchema();
    const deleted = await this.db
      .delete(roomPhotos)
      .where(and(eq(roomPhotos.eventId, eventId), eq(roomPhotos.id, photoId)))
      .returning({ id: roomPhotos.id });
    return deleted.length > 0;
  }
}

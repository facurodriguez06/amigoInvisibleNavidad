import { sql } from "drizzle-orm";
import {
  bigint,
  boolean,
  check,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import type { DareMediaState } from "@/lib/domain/types";

export const events = pgTable(
  "events",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    code: text("code").notNull(),
    title: text("title").notNull(),
    budget: text("budget"),
    eventDate: text("event_date"),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    reminderSentAt: timestamp("reminder_sent_at", { withTimezone: true }),
    notes: text("notes"),
    organizerPinHash: text("organizer_pin_hash").notNull(),
    daresEnabled: boolean("dares_enabled").notNull().default(true),
    customDares: jsonb("custom_dares").$type<string[]>().notNull().default([]),
    status: text("status").notNull().default("DRAFT"),
    currentStepIndex: integer("current_step_index").notNull().default(-1),
    revealPhase: text("reveal_phase").notNull().default("LOBBY"),
    revealAt: timestamp("reveal_at", { withTimezone: true }),
    dareStartedAt: timestamp("dare_started_at", { withTimezone: true }),
    musicPlaying: boolean("music_playing").notNull().default(false),
    mediaState: jsonb("media_state").$type<DareMediaState | null>(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    drawnAt: timestamp("drawn_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("events_code_unique").on(table.code),
    check(
      "events_status_check",
      sql`${table.status} IN ('DRAFT', 'DRAWN', 'REVEALING', 'FINISHED')`
    ),
    check(
      "events_reveal_phase_check",
      sql`${table.revealPhase} IN ('LOBBY', 'MYSTERY', 'COUNTDOWN', 'REVEALED', 'SUMMARY')`
    ),
  ]
);

export const participants = pgTable(
  "participants",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    eventId: bigint("event_id", { mode: "number" })
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    confirmToken: text("confirm_token"),
    confirmedAt: timestamp("confirmed_at", { withTimezone: true }),
    emailStatus: text("email_status").notNull().default("PENDING"),
    emailError: text("email_error"),
    emailSentAt: timestamp("email_sent_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("participants_event_id_idx").on(table.eventId),
    uniqueIndex("participants_event_email_lower_unique").on(
      table.eventId,
      sql`LOWER(${table.email})`
    ),
    check(
      "participants_email_status_check",
      sql`${table.emailStatus} IN ('PENDING', 'SENT', 'FAILED', 'SIMULATED')`
    ),
  ]
);

export const assignments = pgTable(
  "assignments",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    eventId: bigint("event_id", { mode: "number" })
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    giverId: bigint("giver_id", { mode: "number" })
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    receiverId: bigint("receiver_id", { mode: "number" })
      .notNull()
      .references(() => participants.id, { onDelete: "cascade" }),
    revealOrder: integer("reveal_order").notNull(),
    dareCategory: text("dare_category"),
    dareText: text("dare_text"),
    revealedAt: timestamp("revealed_at", { withTimezone: true }),
  },
  (table) => [
    index("assignments_event_id_idx").on(table.eventId),
    index("assignments_giver_id_idx").on(table.giverId),
    index("assignments_receiver_id_idx").on(table.receiverId),
    uniqueIndex("assignments_event_giver_unique").on(
      table.eventId,
      table.giverId
    ),
    uniqueIndex("assignments_event_receiver_unique").on(
      table.eventId,
      table.receiverId
    ),
    uniqueIndex("assignments_event_order_unique").on(
      table.eventId,
      table.revealOrder
    ),
    check(
      "assignments_no_self_gift_check",
      sql`${table.giverId} <> ${table.receiverId}`
    ),
  ]
);

export const roomPhotos = pgTable(
  "room_photos",
  {
    id: bigint("id", { mode: "number" })
      .primaryKey()
      .generatedAlwaysAsIdentity(),
    eventId: bigint("event_id", { mode: "number" })
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    authorName: text("author_name").notNull(),
    caption: text("caption"),
    imageDataUrl: text("image_data_url").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [index("room_photos_event_id_idx").on(table.eventId)]
);

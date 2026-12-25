import type { DareItem } from "@/lib/domain/dares";
import type { DrawPair } from "@/lib/domain/draw";
import type {
  AssignmentWithParticipants,
  DareMediaState,
  EmailStatus,
  EventRecord,
  EventStatus,
  ParticipantRecord,
  RevealPhase,
  RoomPhotoRecord,
} from "@/lib/domain/types";

export interface CreateEventInput {
  code: string;
  title: string;
  budget: string | null;
  eventDate: string | null;
  startsAt?: Date | null;
  notes: string | null;
  organizerPinHash: string;
  daresEnabled?: boolean;
}

export interface AddParticipantInput {
  eventId: number;
  name: string;
  email: string;
}

export interface DrawPairWithDare extends DrawPair {
  dare: DareItem;
}

export interface UpdateRevealStateInput {
  eventId: number;
  status: EventStatus;
  currentStepIndex: number;
  revealPhase: RevealPhase;
  revealAt: Date | null;
  dareStartedAt?: Date | null;
  musicPlaying?: boolean;
  mediaState?: DareMediaState | null;
  markRevealedOrder?: number;
}

export interface AddRoomPhotoInput {
  eventId: number;
  authorName: string;
  caption: string | null;
  imageDataUrl: string;
}

export interface SecretSantaRepository {
  createEvent(input: CreateEventInput): Promise<EventRecord>;
  findEventByCode(code: string): Promise<EventRecord | null>;
  updateEventDareSettings(
    eventId: number,
    daresEnabled: boolean,
    customDares: string[]
  ): Promise<EventRecord>;
  updateEventSchedule(
    eventId: number,
    startsAt: Date | null,
    eventDate?: string | null
  ): Promise<EventRecord>;
  listDrawnEventsPendingReminder(): Promise<EventRecord[]>;
  markEventReminderSent(eventId: number): Promise<EventRecord>;
  listParticipants(eventId: number): Promise<ParticipantRecord[]>;
  addParticipant(input: AddParticipantInput): Promise<ParticipantRecord>;
  removeParticipant(eventId: number, participantId: number): Promise<boolean>;
  ensureParticipantConfirmToken(participantId: number): Promise<string>;
  findParticipantByConfirmToken(
    token: string
  ): Promise<{ participant: ParticipantRecord; event: EventRecord } | null>;
  confirmParticipantByToken(
    token: string
  ): Promise<{ participant: ParticipantRecord; event: EventRecord } | null>;
  saveDrawAssignments(
    eventId: number,
    pairs: readonly DrawPairWithDare[]
  ): Promise<EventRecord>;
  updateAssignmentDare(
    eventId: number,
    revealOrder: number,
    dare: DareItem
  ): Promise<void>;
  updateAssignmentRevealOrders(
    eventId: number,
    orderedAssignmentIds: readonly number[]
  ): Promise<void>;
  listAssignmentsWithParticipants(
    eventId: number
  ): Promise<AssignmentWithParticipants[]>;
  updateParticipantEmailStatus(
    participantId: number,
    status: EmailStatus,
    errorMessage: string | null
  ): Promise<void>;
  updateRevealState(input: UpdateRevealStateInput): Promise<EventRecord>;
  listPhotos(eventId: number): Promise<RoomPhotoRecord[]>;
  addPhoto(input: AddRoomPhotoInput): Promise<RoomPhotoRecord>;
  deletePhoto(eventId: number, photoId: number): Promise<boolean>;
}

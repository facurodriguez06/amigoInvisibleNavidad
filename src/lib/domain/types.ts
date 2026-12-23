import type { DareCategory } from "./dares";

export type EventStatus = "DRAFT" | "DRAWN" | "REVEALING" | "FINISHED";

export type RevealPhase =
  | "LOBBY"
  | "MYSTERY"
  | "COUNTDOWN"
  | "REVEALED"
  | "SUMMARY";

export type EmailStatus = "PENDING" | "SENT" | "FAILED" | "SIMULATED";

export type OrnamentSfxKind = "bauble" | "star" | "pine" | "gift";

export interface DareMediaState {
  playing: boolean;
  positionSec: number;
  captions: boolean;
  fullscreen?: boolean;
  reloadId?: string;
  sfx?: {
    kind: OrnamentSfxKind;
    index: number;
    id: string;
  } | null;
  updatedAt: string;
}

export interface EventRecord {
  id: number;
  code: string;
  title: string;
  budget: string | null;
  eventDate: string | null;
  startsAt: string | null;
  reminderSentAt: string | null;
  notes: string | null;
  organizerPinHash: string;
  daresEnabled: boolean;
  customDares: string[];
  status: EventStatus;
  currentStepIndex: number;
  revealPhase: RevealPhase;
  revealAt: string | null;
  dareStartedAt: string | null;
  musicPlaying: boolean;
  mediaState: DareMediaState | null;
  createdAt: string;
  drawnAt: string | null;
}

export interface ParticipantRecord {
  id: number;
  eventId: number;
  name: string;
  email: string;
  confirmToken: string | null;
  confirmedAt: string | null;
  emailStatus: EmailStatus;
  emailError: string | null;
  emailSentAt: string | null;
  createdAt: string;
}

export interface AssignmentRecord {
  id: number;
  eventId: number;
  giverId: number;
  receiverId: number;
  revealOrder: number;
  dareCategory: DareCategory | null;
  dareText: string | null;
  revealedAt: string | null;
}

export interface AssignmentWithParticipants {
  id: number;
  revealOrder: number;
  dareCategory: DareCategory | null;
  dareText: string | null;
  revealedAt: string | null;
  giver: Pick<ParticipantRecord, "id" | "name" | "email">;
  receiver: Pick<ParticipantRecord, "id" | "name" | "email">;
}

export interface PublicRevealedPair {
  revealOrder: number;
  giverName: string;
  receiverName: string;
}

export interface PublicParticipantStatus {
  name: string;
  confirmed: boolean;
  confirmedAt: string | null;
}

export interface RoomPhotoRecord {
  id: number;
  eventId: number;
  authorName: string;
  caption: string | null;
  imageDataUrl: string;
  createdAt: string;
}

export interface LiveRoomSnapshot {
  event: {
    code: string;
    title: string;
    budget: string | null;
    eventDate: string | null;
    startsAt: string;
    notes: string | null;
    daresEnabled: boolean;
    status: EventStatus;
    currentStepIndex: number;
    revealPhase: RevealPhase;
    revealAt: string | null;
    dareStartedAt: string | null;
    musicPlaying: boolean;
    mediaState: DareMediaState | null;
    totalParticipants: number;
    confirmedCount: number;
  };
  serverNow: string;
  isOrganizer: boolean;
  participantNames: string[];
  participantStatuses: PublicParticipantStatus[];
  currentCard: {
    revealOrder: number;
    receiverName: string;
    /** Only populated when phase is REVEALED or countdown has reached revealAt */
    giverName: string | null;
    dare: {
      category: DareCategory;
      text: string;
    } | null;
  } | null;
  revealedPairs: PublicRevealedPair[];
}

export type RevealAction =
  | "START"
  | "REVEAL_CURRENT"
  | "REROLL_DARE"
  | "START_DARE_MEDIA"
  | "STOP_DARE_MEDIA"
  | "SYNC_MEDIA"
  | "PLAY_SFX"
  | "TOGGLE_MUSIC"
  | "NEXT"
  | "PREVIOUS"
  | "FINISH"
  | "RESET_LOBBY";

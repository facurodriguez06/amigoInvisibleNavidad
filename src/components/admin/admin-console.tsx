"use client";

import Link from "next/link";
import React, { useCallback, useEffect, useState } from "react";
import { FairyGarland } from "@/components/christmas/atmosphere";
import { InteractiveJingleBells } from "@/components/christmas/interactive-ornaments";
import { HolidayMusicPlayer } from "@/components/christmas/music-player";
import {
  CandyCaneBow,
  ChristmasTreeCrest,
  ChristmasWreath,
  HollySprig,
  PineCornerOrnament,
  UiIcon,
  WaxSealStamp,
} from "@/components/christmas/ornaments";
import { QrCard } from "@/components/christmas/qr-card";
import type { EmailStatus, EventStatus } from "@/lib/domain/types";

interface AdminEventData {
  code: string;
  title: string;
  budget: string | null;
  eventDate: string | null;
  startsAt: string | null;
  reminderSentAt: string | null;
  notes: string | null;
  daresEnabled: boolean;
  customDares: string[];
  status: EventStatus;
  revealPhase: string;
  currentStepIndex: number;
  createdAt: string;
  drawnAt: string | null;
}

function isoToLocalDatetimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

interface AdminParticipant {
  id: number;
  name: string;
  email: string;
  confirmedAt?: string | null;
  emailStatus: EmailStatus;
  emailError: string | null;
  emailSentAt: string | null;
}

interface AdminResponse {
  authenticated: boolean;
  storageMode?: "neon" | "local";
  smtpConfigured?: boolean;
  eventTitle?: string;
  event?: AdminEventData;
  participants?: AdminParticipant[];
  error?: string;
}

const STATUS_LABELS: Record<EventStatus, string> = {
  DRAFT: "Preparando lista",
  DRAWN: "Sorteo realizado",
  REVEALING: "Revelación en vivo",
  FINISHED: "Revelación finalizada",
};

function EmailBadge({ status }: { status: EmailStatus }) {
  if (status === "SENT") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-pine-700 bg-pine-900 px-3 py-1 text-[11px] font-bold tracking-wider text-cream-50 uppercase">
        <UiIcon name="check" className="h-3 w-3 text-gold-300" />
        Enviado
      </span>
    );
  }
  if (status === "SIMULATED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-gold-500 bg-gold-100 px-3 py-1 text-[11px] font-bold tracking-wider text-pine-900 uppercase">
        Simulado
      </span>
    );
  }
  if (status === "FAILED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-crimson-600 bg-crimson-100 px-3 py-1 text-[11px] font-bold tracking-wider text-crimson-700 uppercase">
        Error de envío
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-cream-300 bg-cream-100 px-3 py-1 text-[11px] font-bold tracking-wider text-ink-600 uppercase">
      Pendiente
    </span>
  );
}

export function AdminConsole({ code }: { code: string }) {
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [lockedTitle, setLockedTitle] = useState<string>("");
  const [storageMode, setStorageMode] = useState<"neon" | "local">("neon");
  const [smtpConfigured, setSmtpConfigured] = useState<boolean>(true);
  const [event, setEvent] = useState<AdminEventData | null>(null);
  const [participants, setParticipants] = useState<AdminParticipant[]>([]);

  // Auth gate state
  const [pinInput, setPinInput] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifyingPin, setVerifyingPin] = useState(false);

  // Add participant state
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [adding, setAdding] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  // Draw confirmation modal
  const [confirmDrawOpen, setConfirmDrawOpen] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const [resendingId, setResendingId] = useState<number | null>(null);

  // Dares settings state
  const [customDareInput, setCustomDareInput] = useState("");
  const [savingDares, setSavingDares] = useState(false);

  // Schedule & reminder state
  const [startsAtInput, setStartsAtInput] = useState("");
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [sendingReminder, setSendingReminder] = useState(false);

  const loadAdminData = useCallback(async () => {
    try {
      const response = await fetch(
        `/api/events/${encodeURIComponent(code)}/admin`,
        { cache: "no-store" }
      );
      if (response.status === 404) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const data = (await response.json()) as AdminResponse;
      if (response.status === 401) {
        setAuthenticated(false);
        setLockedTitle(data.eventTitle || code);
        setLoading(false);
        return;
      }

      if (response.ok && data.authenticated && data.event) {
        setAuthenticated(true);
        setEvent(data.event);
        setStartsAtInput(isoToLocalDatetimeInput(data.event.startsAt));
        setParticipants(data.participants ?? []);
        setStorageMode(data.storageMode ?? "neon");
        setSmtpConfigured(Boolean(data.smtpConfigured));
      }
      setLoading(false);
    } catch {
      setActionError("No pudimos cargar el panel. Recarga la página.");
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    let active = true;
    fetch(`/api/events/${encodeURIComponent(code)}/admin`, {
      cache: "no-store",
    })
      .then(async (response) => {
        if (!active) return;
        if (response.status === 404) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        const data = (await response.json()) as AdminResponse;
        if (!active) return;
        if (response.status === 401) {
          setAuthenticated(false);
          setLockedTitle(data.eventTitle || code);
          setLoading(false);
          return;
        }
        if (response.ok && data.authenticated && data.event) {
          setAuthenticated(true);
          setEvent(data.event);
          setStartsAtInput(isoToLocalDatetimeInput(data.event.startsAt));
          setParticipants(data.participants ?? []);
          setStorageMode(data.storageMode ?? "neon");
          setSmtpConfigured(Boolean(data.smtpConfigured));
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setActionError("No pudimos cargar el panel. Recarga la página.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [code]);

  async function handleSaveSchedule(e: React.FormEvent) {
    e.preventDefault();
    if (!startsAtInput) return;
    setActionError(null);
    setActionNotice(null);
    setSavingSchedule(true);
    try {
      const iso = new Date(startsAtInput).toISOString();
      const res = await fetch(
        `/api/events/${encodeURIComponent(code)}/settings`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ startsAt: iso }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setActionError(data.error || "No pudimos actualizar la hora de inicio.");
        return;
      }
      setActionNotice(
        "Hora de inicio actualizada. El cronómetro público ya muestra el nuevo horario."
      );
      await loadAdminData();
    } finally {
      setSavingSchedule(false);
    }
  }

  async function handleSendReminderNow() {
    setActionError(null);
    setActionNotice(null);
    setSendingReminder(true);
    try {
      const res = await fetch(
        `/api/events/${encodeURIComponent(code)}/reminder`,
        { method: "POST" }
      );
      const data = (await res.json()) as {
        sent?: number;
        simulated?: number;
        failed?: number;
        error?: string;
      };
      if (!res.ok) {
        setActionError(data.error || "No pudimos enviar el recordatorio.");
        return;
      }
      const delivered = (data.sent ?? 0) + (data.simulated ?? 0);
      setActionNotice(
        `Recordatorio enviado a ${delivered} participante(s)${
          data.failed ? ` (${data.failed} con error)` : ""
        }.`
      );
      await loadAdminData();
    } finally {
      setSendingReminder(false);
    }
  }

  async function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setVerifyingPin(true);
    try {
      const res = await fetch(`/api/events/${encodeURIComponent(code)}/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin: pinInput }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setAuthError(data.error || "Clave incorrecta.");
        setVerifyingPin(false);
        return;
      }
      setPinInput("");
      setVerifyingPin(false);
      await loadAdminData();
    } catch {
      setAuthError("Error de conexión al verificar clave.");
      setVerifyingPin(false);
    }
  }

  async function handleAddParticipant(e: React.FormEvent) {
    e.preventDefault();
    setActionError(null);
    setActionNotice(null);
    setAdding(true);

    try {
      const res = await fetch(
        `/api/events/${encodeURIComponent(code)}/participants`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: nameInput, email: emailInput }),
        }
      );
      const data = (await res.json()) as {
        participant?: AdminParticipant;
        error?: string;
      };
      if (!res.ok || !data.participant) {
        setActionError(data.error || "No se pudo agregar al participante.");
        setAdding(false);
        return;
      }
      setParticipants((prev) => [...prev, data.participant!]);
      setNameInput("");
      setEmailInput("");
      setAdding(false);
    } catch {
      setActionError("Error de conexión al guardar participante.");
      setAdding(false);
    }
  }

  async function handleRemoveParticipant(participantId: number) {
    setActionError(null);
    try {
      const res = await fetch(
        `/api/events/${encodeURIComponent(code)}/participants/${participantId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        setParticipants((prev) => prev.filter((p) => p.id !== participantId));
      } else {
        const data = (await res.json()) as { error?: string };
        setActionError(data.error || "No se pudo eliminar.");
      }
    } catch {
      setActionError("Error de conexión al eliminar participante.");
    }
  }

  async function handleExecuteDraw() {
    setDrawing(true);
    setActionError(null);
    setActionNotice(null);

    try {
      const res = await fetch(`/api/events/${encodeURIComponent(code)}/draw`, {
        method: "POST",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        smtpConfigured?: boolean;
        summary?: {
          total: number;
          sent: number;
          simulated: number;
          failed: number;
        };
        participants?: AdminParticipant[];
        error?: string;
      };

      if (!res.ok) {
        setActionError(data.error || "No se pudo realizar el sorteo.");
        setDrawing(false);
        setConfirmDrawOpen(false);
        return;
      }

      if (data.participants) {
        setParticipants(data.participants);
      }
      if (data.summary) {
        if (data.summary.simulated > 0) {
          setActionNotice(
            `Sorteo secreto realizado para ${data.summary.total} personas. Los correos quedaron en modo simulado porque SMTP aún no está configurado en el servidor.`
          );
        } else if (data.summary.failed > 0) {
          setActionNotice(
            `Sorteo realizado: ${data.summary.sent} correos enviados y ${data.summary.failed} con error (puedes reenviarlos individualmente abajo).`
          );
        } else {
          setActionNotice(
            `Sorteo secreto completado y ${data.summary.sent} correos navideños enviados con éxito.`
          );
        }
      }

      setConfirmDrawOpen(false);
      setDrawing(false);
      await loadAdminData();
    } catch {
      setActionError("Error de conexión durante el sorteo.");
      setDrawing(false);
      setConfirmDrawOpen(false);
    }
  }

  async function handleResendEmail(participantId: number) {
    setResendingId(participantId);
    setActionError(null);
    setActionNotice(null);

    try {
      const res = await fetch(
        `/api/events/${encodeURIComponent(code)}/participants/${participantId}/resend`,
        { method: "POST" }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        emailStatus?: EmailStatus;
        emailError?: string | null;
        error?: string;
      };

      if (!res.ok) {
        setActionError(data.error || "No se pudo reenviar el correo.");
      } else {
        setParticipants((prev) =>
          prev.map((p) =>
            p.id === participantId
              ? {
                  ...p,
                  emailStatus: data.emailStatus ?? p.emailStatus,
                  emailError: data.emailError ?? null,
                }
              : p
          )
        );
        setActionNotice(
          data.emailStatus === "SENT"
            ? "Correo reenviado correctamente."
            : data.emailStatus === "SIMULATED"
              ? "Reenvío simulado (configura SMTP para correos reales)."
              : data.emailError || "Falló el reenvío del correo."
        );
      }
    } catch {
      setActionError("Error de conexión al reenviar el correo.");
    } finally {
      setResendingId(null);
    }
  }

  async function saveDareSettings(
    nextEnabled: boolean,
    nextCustomDares: string[]
  ) {
    setSavingDares(true);
    setActionError(null);
    try {
      const res = await fetch(
        `/api/events/${encodeURIComponent(code)}/settings`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            daresEnabled: nextEnabled,
            customDares: nextCustomDares,
          }),
        }
      );
      const data = (await res.json()) as {
        daresEnabled?: boolean;
        customDares?: string[];
        error?: string;
      };
      if (!res.ok) {
        setActionError(data.error || "No pudimos actualizar las prendas.");
      } else {
        setEvent((prev) =>
          prev
            ? {
                ...prev,
                daresEnabled: data.daresEnabled ?? nextEnabled,
                customDares: data.customDares ?? nextCustomDares,
              }
            : prev
        );
      }
    } catch {
      setActionError("Error de conexión al guardar prendas.");
    } finally {
      setSavingDares(false);
    }
  }

  async function handleAddCustomDare(e: React.FormEvent) {
    e.preventDefault();
    if (!event) return;
    const text = customDareInput.trim();
    if (text.length < 4) return;
    const nextList = [...event.customDares, text];
    setCustomDareInput("");
    await saveDareSettings(event.daresEnabled, nextList);
  }

  async function handleRemoveCustomDare(index: number) {
    if (!event) return;
    const nextList = event.customDares.filter((_, idx) => idx !== index);
    await saveDareSettings(event.daresEnabled, nextList);
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-100 px-4">
        <div className="stationery-card px-10 py-8 text-center">
          <ChristmasWreath className="mx-auto h-14 w-14" />
          <p className="mt-3 font-display text-xl text-pine-900">
            Abriendo el escritorio navideño...
          </p>
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-cream-100 px-4">
        <div className="stationery-card max-w-md p-3 text-center">
          <div className="rounded-3xl border border-gold-500 px-8 py-10">
            <p className="text-xs font-bold tracking-wider text-crimson-600 uppercase">
              Código no encontrado
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-pine-900">
              No existe la sala {code}
            </h1>
            <p className="mt-3 text-sm text-ink-600">
              Verifica que el código esté escrito correctamente o crea un nuevo
              sorteo desde el inicio.
            </p>
            <Link
              href="/"
              className="btn-letterpress mt-6 inline-flex items-center gap-2 rounded-full border border-pine-900 bg-pine-900 px-6 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-800"
            >
              <UiIcon name="arrowLeft" className="h-4 w-4" />
              <span>Volver al inicio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-pine-900 px-4 py-12">
        <div className="w-full max-w-md rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 shadow-2xl">
          <div className="relative rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-7 py-9 text-center">
            <PineCornerOrnament className="pointer-events-none absolute top-2.5 left-2.5 h-10 w-10" />
            <PineCornerOrnament className="pointer-events-none absolute top-2.5 right-2.5 h-10 w-10 -scale-x-100" />

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-crimson-700 bg-crimson-600 text-cream-50">
              <UiIcon name="lock" className="h-6 w-6" />
            </div>

            <p className="mt-4 text-xs font-bold tracking-wider text-gold-600 uppercase">
              Acceso de Organizador
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-bold text-pine-900">
              {lockedTitle}
            </h1>
            <p className="mt-2 inline-block rounded-full bg-pine-100 px-3.5 py-1 font-mono text-xs font-bold tracking-[0.18em] text-pine-900">
              {code}
            </p>

            <form
              onSubmit={handlePinSubmit}
              className="mt-6 space-y-4 text-left"
            >
              <div>
                <label
                  htmlFor="organizer-pin"
                  className="block text-xs font-semibold tracking-wide text-pine-900 uppercase"
                >
                  Clave del organizador
                </label>
                <input
                  id="organizer-pin"
                  type="password"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="Ingresa tu clave"
                  className="input-editorial mt-2 w-full rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm text-ink-900 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
                />
              </div>

              {authError && (
                <p className="rounded-xl border border-crimson-600 bg-crimson-100 px-3.5 py-2.5 text-xs font-medium text-crimson-700">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={verifyingPin}
                className="btn-letterpress w-full cursor-pointer rounded-full border border-crimson-700 bg-crimson-600 px-5 py-3.5 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-60"
              >
                {verifyingPin ? "Verificando..." : "Ingresar al panel"}
              </button>
            </form>

            <div className="mt-6 border-t border-cream-200 pt-4">
              <Link
                href={`/sala/${encodeURIComponent(code)}`}
                className="text-xs font-bold tracking-wider text-pine-900 uppercase underline decoration-gold-500 underline-offset-4 hover:text-crimson-600"
              >
                Ir a la Sala de Revelación como invitado
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!event) return null;

  const isDraft = event.status === "DRAFT";
  const canDraw = isDraft && participants.length >= 3;
  const readinessPct = Math.min(100, Math.round((participants.length / 3) * 100));

  return (
    <div className="min-h-screen bg-cream-100 text-ink-900">
      {/* Top Festive Banner with Garland Swag */}
      <header className="relative overflow-hidden border-b-4 border-crimson-600 bg-pine-900 text-cream-50">
        <div className="pointer-events-none w-full">
          <FairyGarland className="h-9 w-full" />
        </div>
        <div className="mx-auto flex max-w-6xl flex-col gap-5 px-4 pt-2 pb-6 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="flex items-start gap-4">
            <Link
              href="/"
              title="Volver al inicio"
              className="mt-0.5 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-gold-500/70 bg-pine-950 transition-colors hover:bg-pine-800"
            >
              <ChristmasTreeCrest className="h-8 w-8" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-gold-500/80 bg-pine-950 px-3 py-0.5 font-mono text-xs font-bold tracking-[0.16em] text-gold-300">
                  {event.code}
                </span>
                <span className="rounded-full border border-cream-50/25 bg-pine-800 px-3 py-0.5 text-[11px] font-semibold tracking-wider text-cream-100 uppercase">
                  {STATUS_LABELS[event.status]}
                </span>
              </div>
              <h1 className="mt-1.5 font-display text-2xl font-bold text-cream-50 sm:text-3xl">
                {event.title}
              </h1>
              {(event.budget || event.eventDate) && (
                <p className="mt-1 text-xs text-cream-200/85">
                  {[
                    event.eventDate && `Fecha: ${event.eventDate}`,
                    event.budget && `Presupuesto: ${event.budget}`,
                  ]
                    .filter(Boolean)
                    .join("  ·  ")}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <HolidayMusicPlayer compact />
            <Link
              href={`/sala/${encodeURIComponent(event.code)}`}
              className="btn-letterpress inline-flex items-center gap-2 rounded-full border border-gold-500 bg-gold-500 px-5 py-2.5 text-xs font-bold tracking-wider text-pine-950 uppercase hover:bg-gold-300"
            >
              <UiIcon name="screen" className="h-4 w-4" />
              <span>Abrir Sala en Vivo</span>
            </Link>
          </div>
        </div>
      </header>

      {/* Environment Notices (only when local dev / unconfigured SMTP) */}
      {(storageMode === "local" || !smtpConfigured) && (
        <div className="border-b border-gold-500/50 bg-gold-100 px-4 py-2.5 text-center text-xs text-pine-900">
          {storageMode === "local" && (
            <span className="mr-4 inline-block font-medium">
              Almacenamiento local activo (agrega{" "}
              <code className="font-mono font-bold">DATABASE_URL</code> de Neon
              para producción).
            </span>
          )}
          {!smtpConfigured && (
            <span className="inline-block font-medium">
              Correos en modo simulación (agrega{" "}
              <code className="font-mono font-bold">SMTP_USER</code> y{" "}
              <code className="font-mono font-bold">SMTP_PASS</code> para envíos
              reales por Gmail).
            </span>
          )}
        </div>
      )}

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {actionError && (
          <div
            role="alert"
            className="mb-6 rounded-2xl border border-crimson-600 bg-crimson-100 px-5 py-3.5 text-sm font-medium text-crimson-700"
          >
            {actionError}
          </div>
        )}
        {actionNotice && (
          <div
            role="status"
            className="mb-6 rounded-2xl border border-pine-700 bg-pine-900 px-5 py-3.5 text-sm font-medium text-cream-50"
          >
            {actionNotice}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column: Participants Ledger */}
          <section className="animate-editorial-up stationery-card p-3 lg:col-span-7">
            <div className="rounded-3xl border border-gold-500/70 bg-cream-50 p-6 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-200 pb-5">
                <div className="flex items-center gap-3.5">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-cream-300 bg-pine-100">
                    <ChristmasWreath className="h-10 w-10" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold tracking-wider text-gold-600 uppercase">
                      Lista de Invitados
                    </p>
                    <h2 className="mt-0.5 font-display text-2xl font-bold text-pine-900">
                      Participantes ({participants.length})
                    </h2>
                  </div>
                </div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-cream-300 bg-cream-100 px-3.5 py-1.5 text-xs font-semibold text-ink-600">
                  <UiIcon
                    name="eyeOff"
                    className="h-3.5 w-3.5 text-crimson-600"
                  />
                  <span>Sorteo ciego</span>
                </div>
              </div>

              {/* Add participant form (only in DRAFT) */}
              {isDraft && (
                <form
                  onSubmit={handleAddParticipant}
                  className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-cream-300 bg-cream-100 p-4 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5">
                    <label
                      htmlFor="participant-name"
                      className="block text-[11px] font-bold tracking-wider text-pine-900 uppercase"
                    >
                      Nombre
                    </label>
                    <input
                      id="participant-name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={60}
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="Ej. Sofía"
                      className="input-editorial mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-ink-900 focus:border-pine-800 focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-5">
                    <label
                      htmlFor="participant-email"
                      className="block text-[11px] font-bold tracking-wider text-pine-900 uppercase"
                    >
                      Correo electrónico
                    </label>
                    <input
                      id="participant-email"
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="sofia@gmail.com"
                      className="input-editorial mt-1.5 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-ink-900 focus:border-pine-800 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-end sm:col-span-2">
                    <button
                      type="submit"
                      disabled={adding}
                      className="btn-letterpress flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full border border-pine-900 bg-pine-900 px-3 py-2.5 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-800 disabled:opacity-60"
                    >
                      <UiIcon name="plus" className="h-4 w-4" />
                      <span>{adding ? "..." : "Sumar"}</span>
                    </button>
                  </div>
                </form>
              )}

              {/* Participants List */}
              <div className="mt-6">
                {participants.length === 0 ? (
                  <div className="rounded-2xl border-2 border-dashed border-cream-300 bg-cream-100/70 px-6 py-10 text-center">
                    <CandyCaneBow className="mx-auto h-12 w-12" />
                    <p className="mt-3 font-display text-lg font-bold text-pine-900">
                      Aún no cargaste participantes
                    </p>
                    <p className="mt-1 text-xs text-ink-600">
                      Agrega al menos 3 personas con sus correos para habilitar
                      el sorteo secreto.
                    </p>
                  </div>
                ) : (
                  <ul className="max-h-[540px] space-y-2.5 overflow-y-auto pr-1">
                    {participants.map((person, index) => (
                      <li
                        key={person.id}
                        className="animate-row-enter flex flex-col gap-3 rounded-2xl border border-cream-200 bg-cream-50 px-4 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-500/80 bg-gold-100 font-display text-xs font-bold text-pine-900">
                            {index + 1}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate font-display text-base font-bold text-pine-900">
                              {person.name}
                            </p>
                            <p className="truncate text-xs text-ink-600">
                              {person.email}
                            </p>
                            {person.emailError && (
                              <p className="mt-0.5 text-[11px] text-crimson-600">
                                {person.emailError}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-end gap-2 shrink-0">
                          {!isDraft && (
                            <>
                              <EmailBadge status={person.emailStatus} />
                              <span
                                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-wider uppercase ${
                                  person.confirmedAt
                                    ? "border-gold-500 bg-gold-100 text-pine-900"
                                    : "border-cream-300 bg-cream-100 text-ink-600"
                                }`}
                              >
                                {person.confirmedAt && (
                                  <UiIcon
                                    name="check"
                                    className="h-3 w-3 text-pine-900"
                                  />
                                )}
                                <span>
                                  {person.confirmedAt
                                    ? "Confirmó"
                                    : "Sin confirmar"}
                                </span>
                              </span>
                            </>
                          )}

                          {isDraft ? (
                            <button
                              type="button"
                              onClick={() => handleRemoveParticipant(person.id)}
                              title={`Quitar a ${person.name}`}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-cream-300 bg-cream-100 px-3 py-1.5 text-xs font-semibold text-ink-600 transition-colors hover:border-crimson-600 hover:bg-crimson-100 hover:text-crimson-700"
                            >
                              <UiIcon name="trash" className="h-3.5 w-3.5" />
                              <span>Quitar</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={resendingId === person.id}
                              onClick={() => handleResendEmail(person.id)}
                              className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-pine-800/30 bg-cream-100 px-3 py-1.5 text-[11px] font-bold tracking-wider text-pine-900 uppercase transition-colors hover:bg-pine-100 disabled:opacity-50"
                            >
                              <UiIcon name="refresh" className="h-3 w-3" />
                              <span>
                                {resendingId === person.id
                                  ? "Enviando..."
                                  : "Reenviar"}
                              </span>
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </section>

          {/* Right Column: Draw Trigger / QR + Dares Card */}
          <aside className="animate-editorial-up delay-150 space-y-6 lg:col-span-5">
            {isDraft ? (
              <div className="stationery-card-dark p-3 text-cream-50">
                <div className="rounded-3xl border border-gold-500/70 px-6 py-8 text-center">
                  <div className="flex justify-center">
                    <div className={canDraw ? "animate-envelope-float" : ""}>
                      <WaxSealStamp className="h-22 w-22" label="SORTEO" />
                    </div>
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-bold text-cream-50">
                    Sortear y enviar correos
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-cream-200/85">
                    El sistema asignará al azar quién le regala a quién (nadie
                    se toca a sí mismo) y enviará la postal confidencial a cada
                    casilla.
                  </p>

                  {/* Participant Readiness Meter */}
                  <div className="mt-5 text-left">
                    <div className="flex items-center justify-between text-[11px] font-bold tracking-wider text-gold-300 uppercase">
                      <span>Mínimo para sortear</span>
                      <span>
                        {canDraw
                          ? `Listo (${participants.length})`
                          : `${participants.length} / 3`}
                      </span>
                    </div>
                    <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-gold-500/50 bg-pine-950">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          canDraw ? "bg-gold-500" : "bg-crimson-600"
                        }`}
                        style={{ width: `${readinessPct}%` }}
                      />
                    </div>
                  </div>

                  <div className="mt-5 rounded-2xl border border-gold-500/40 bg-pine-950 px-4 py-3 text-left text-xs text-cream-200">
                    <p className="font-bold tracking-wider text-gold-300 uppercase">
                      Garantía sin spoilers
                    </p>
                    <p className="mt-1 leading-relaxed">
                      El resultado nunca se muestra en este panel. También
                      puedes participar con total misterio hasta Nochebuena.
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={!canDraw}
                    onClick={() => setConfirmDrawOpen(true)}
                    className="btn-letterpress mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-gold-500 bg-crimson-600 px-5 py-4 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <UiIcon name="mail" className="h-4 w-4" />
                    <span>
                      {participants.length < 3
                        ? `Faltan ${3 - participants.length} participante(s)`
                        : `Realizar sorteo (${participants.length} personas)`}
                    </span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="stationery-card-dark p-3 text-cream-50">
                <div className="rounded-3xl border border-gold-500/70 px-6 py-7 text-center">
                  <div className="flex justify-center">
                    <HollySprig className="h-7 w-18" />
                  </div>
                  <h3 className="mt-3 font-display text-2xl font-bold text-cream-50">
                    Listo para Nochebuena
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-cream-200/85">
                    Usa la sala en una TV/compu, comparte el QR para que todos
                    lo vean en sus celulares al mismo tiempo, o combina ambas
                    opciones.
                  </p>

                  <div className="mt-5">
                    <QrCard code={event.code} compact darkFrame />
                  </div>

                  <Link
                    href={`/sala/${encodeURIComponent(event.code)}`}
                    className="btn-letterpress mt-5 flex w-full items-center justify-center gap-2 rounded-full border border-gold-500 bg-crimson-600 px-5 py-3.5 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500"
                  >
                    <UiIcon name="screen" className="h-4 w-4" />
                    <span>Entrar a la Sala de Revelación</span>
                  </Link>
                </div>
              </div>
            )}

            {/* Countdown Schedule & 24h Reminder Card */}
            <div className="stationery-card p-3">
              <div className="rounded-3xl border border-gold-500/70 bg-cream-50 px-5 py-6">
                <p className="text-[11px] font-bold tracking-wider text-crimson-600 uppercase">
                  Cronómetro y Aviso Previo
                </p>
                <h3 className="mt-0.5 font-display text-xl font-bold text-pine-900">
                  Inicio del juego y recordatorio
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-600">
                  La revelación queda bloqueada hasta que el cronómetro llegue a
                  cero. Un día antes se envía un correo avisando a todos que se
                  preparen para los retos.
                </p>

                <form onSubmit={handleSaveSchedule} className="mt-4 space-y-2.5">
                  <label className="block text-[11px] font-bold tracking-wider text-pine-900 uppercase">
                    Fecha y hora exacta de inicio
                  </label>
                  <input
                    type="datetime-local"
                    value={startsAtInput}
                    onChange={(e) => setStartsAtInput(e.target.value)}
                    className="input-editorial w-full rounded-xl border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-sm text-ink-900 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={savingSchedule || !startsAtInput}
                    className="btn-letterpress w-full cursor-pointer rounded-full border border-pine-900 bg-pine-900 px-4 py-2.5 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-800 disabled:opacity-50"
                  >
                    {savingSchedule
                      ? "Guardando..."
                      : "Guardar hora del cronómetro"}
                  </button>
                </form>

                <div className="mt-4 border-t border-cream-300 pt-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-pine-900">
                      Correo recordatorio (1 día antes)
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider uppercase ${
                        event.reminderSentAt
                          ? "bg-pine-900 text-gold-300"
                          : "bg-gold-100 text-gold-600"
                      }`}
                    >
                      {event.reminderSentAt ? "Enviado" : "Pendiente"}
                    </span>
                  </div>

                  <button
                    type="button"
                    disabled={sendingReminder || participants.length === 0}
                    onClick={() => void handleSendReminderNow()}
                    className="btn-letterpress mt-3 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-4 py-2.5 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-50"
                  >
                    <UiIcon name="mail" className="h-3.5 w-3.5" />
                    <span>
                      {sendingReminder
                        ? "Enviando recordatorios..."
                        : event.reminderSentAt
                          ? "Reenviar recordatorio a todos"
                          : "Enviar recordatorio ahora"}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Christmas Dares ("Prendas") Configuration Card */}
            <div className="stationery-card p-3">
              <div className="rounded-3xl border border-gold-500/70 bg-cream-50 px-5 py-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-cream-300 bg-gold-100">
                      <InteractiveJingleBells className="h-9 w-9" />
                    </div>
                    <div>
                      <p className="text-[11px] font-bold tracking-wider text-gold-600 uppercase">
                        Dinámica en Nochebuena
                      </p>
                      <h3 className="mt-0.5 font-display text-xl font-bold text-pine-900">
                        Prendas divertidas
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={event.daresEnabled}
                    disabled={savingDares}
                    onClick={() =>
                      void saveDareSettings(
                        !event.daresEnabled,
                        event.customDares
                      )
                    }
                    className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[11px] font-bold tracking-wider uppercase transition-colors ${
                      event.daresEnabled
                        ? "border-pine-900 bg-pine-900 text-gold-300"
                        : "border-cream-300 bg-cream-200 text-ink-600"
                    }`}
                  >
                    {event.daresEnabled ? "Activas" : "Pausadas"}
                  </button>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-ink-600">
                  Antes de abrir cada sobre, el destinatario cumple una prenda
                  graciosa (incluye 20 retos navideños listos y botón para
                  cambiarla en vivo).
                </p>

                {event.daresEnabled && (
                  <div className="mt-4 border-t border-cream-200 pt-4">
                    <form onSubmit={handleAddCustomDare} className="flex gap-2">
                      <input
                        type="text"
                        minLength={4}
                        maxLength={160}
                        value={customDareInput}
                        onChange={(e) => setCustomDareInput(e.target.value)}
                        placeholder="Sumar prenda propia (ej. imitar a un familiar)"
                        className="input-editorial min-w-0 flex-1 rounded-xl border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-xs text-ink-900 placeholder:text-ink-600/60 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={
                          savingDares || customDareInput.trim().length < 4
                        }
                        className="cursor-pointer rounded-full border border-pine-900 bg-pine-900 px-4 py-2 text-[11px] font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-800 disabled:opacity-45"
                      >
                        Sumar
                      </button>
                    </form>

                    {event.customDares.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {event.customDares.map((dareText, idx) => (
                          <li
                            key={`${dareText}-${idx}`}
                            className="animate-row-enter flex items-center justify-between gap-2 rounded-xl border border-cream-300 bg-cream-100 px-3.5 py-2.5 text-xs text-pine-900"
                          >
                            <span className="leading-snug">{dareText}</span>
                            <button
                              type="button"
                              onClick={() => void handleRemoveCustomDare(idx)}
                              aria-label="Eliminar prenda"
                              className="shrink-0 cursor-pointer rounded-full p-1 text-ink-600 hover:bg-crimson-100 hover:text-crimson-600"
                            >
                              <UiIcon name="close" className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Draw Confirmation Modal */}
      {confirmDrawOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-draw-title"
          className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center bg-pine-950/80 px-4"
        >
          <div className="animate-modal-panel w-full max-w-md rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 shadow-2xl">
            <div className="rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-6 py-7 text-center">
              <ChristmasWreath className="mx-auto h-14 w-14" />
              <h3
                id="confirm-draw-title"
                className="mt-3 font-display text-2xl font-bold text-pine-900"
              >
                ¿Confirmar el sorteo?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-600">
                Se sortearán <strong>{participants.length} personas</strong> y
                se cerrará la lista para enviar los correos privados.
              </p>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={drawing}
                  onClick={() => setConfirmDrawOpen(false)}
                  className="cursor-pointer rounded-full border border-cream-300 bg-cream-100 px-4 py-3 text-xs font-bold tracking-wider text-ink-900 uppercase hover:bg-cream-200 disabled:opacity-50"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={drawing}
                  onClick={handleExecuteDraw}
                  className="btn-letterpress cursor-pointer rounded-full border border-crimson-700 bg-crimson-600 px-4 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-50"
                >
                  {drawing ? "Sorteando..." : "Sí, sortear"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

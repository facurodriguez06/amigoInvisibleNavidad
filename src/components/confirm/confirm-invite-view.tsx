"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import {
  CelebrationBurstCanvas,
  FairyGarland,
  SnowfallCanvas,
} from "@/components/christmas/atmosphere";
import {
  ChristmasStar,
  ChristmasWreath,
  HollySprig,
  PineCornerOrnament,
  UiIcon,
  WinterPineSkyline,
} from "@/components/christmas/ornaments";
import { playRevealFanfare } from "@/lib/audio/holiday-chimes";
import type { PublicParticipantStatus } from "@/lib/domain/types";

interface ConfirmPayload {
  participantName: string;
  confirmed: boolean;
  confirmedAt: string | null;
  event: {
    code: string;
    title: string;
    eventDate: string | null;
    budget: string | null;
  };
  participantStatuses: PublicParticipantStatus[];
  error?: string;
}

export function ConfirmInviteView({ token }: { token: string }) {
  const [data, setData] = useState<ConfirmPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [burstKey, setBurstKey] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`/api/confirm/${encodeURIComponent(token)}`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return;
        if (res.status === 404) {
          setNotFound(true);
          setLoading(false);
          return;
        }
        const json = (await res.json()) as ConfirmPayload;
        if (!active) return;
        if (!res.ok) {
          setError(json.error || "No pudimos cargar tu invitación.");
        } else {
          setData(json);
        }
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("Error de conexión. Intenta recargar la página.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  async function handleConfirm() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/confirm/${encodeURIComponent(token)}`, {
        method: "POST",
      });
      const json = (await res.json()) as ConfirmPayload;
      if (!res.ok) {
        setError(json.error || "No pudimos registrar tu confirmación.");
        setSubmitting(false);
        return;
      }
      setData(json);
      setBurstKey(`confirm-${Date.now()}`);
      playRevealFanfare();
      setSubmitting(false);
    } catch {
      setError("Error de conexión al confirmar. Intenta de nuevo.");
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pine-900 px-4 text-cream-50">
        <div className="rounded-3xl border-2 border-gold-500 bg-pine-950 px-10 py-8 text-center">
          <ChristmasWreath className="mx-auto h-14 w-14" />
          <p className="mt-4 font-display text-2xl">
            Abriendo tu invitación navideña...
          </p>
        </div>
      </div>
    );
  }

  if (notFound || !data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-pine-900 px-4 text-cream-50">
        <div className="max-w-md rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-center text-ink-900">
          <div className="rounded-[1.5rem] border border-gold-500 px-8 py-10">
            <p className="text-xs font-bold tracking-wider text-crimson-600 uppercase">
              Enlace no válido
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-pine-900">
              No encontramos esta invitación
            </h1>
            <p className="mt-2 text-sm text-ink-600">
              {error ||
                "Pídele al organizador que te reenvíe el correo desde el panel."}
            </p>
            <Link
              href="/"
              className="btn-letterpress mt-6 inline-flex items-center gap-2 rounded-full border border-pine-900 bg-pine-900 px-6 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-800"
            >
              <UiIcon name="arrowLeft" className="h-4 w-4" />
              <span>Ir al inicio</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const confirmedCount = data.participantStatuses.filter(
    (p) => p.confirmed
  ).length;
  const totalCount = data.participantStatuses.length;
  const progressPct =
    totalCount > 0 ? Math.round((confirmedCount / totalCount) * 100) : 0;

  return (
    <div className="relative flex min-h-screen flex-col overflow-x-hidden bg-pine-900 text-cream-50">
      <SnowfallCanvas density={36} tone="dark" />
      <CelebrationBurstCanvas triggerKey={burstKey} />

      <div className="pointer-events-none relative z-10 w-full">
        <FairyGarland className="h-11 w-full" />
      </div>

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center px-4 py-6 sm:px-6 sm:py-10">
        <section className="animate-editorial-scale w-full rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-3 text-center text-ink-900 shadow-2xl">
          <div className="relative rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-6 py-9 sm:px-10 sm:py-11">
            <PineCornerOrnament className="pointer-events-none absolute top-3 left-3 h-11 w-11" />
            <PineCornerOrnament className="pointer-events-none absolute top-3 right-3 h-11 w-11 -scale-x-100" />

            <ChristmasWreath className="mx-auto h-18 w-18" />

            <p className="font-script mt-3 text-3xl text-crimson-600 sm:text-4xl">
              ¡Hola {data.participantName}!
            </p>
            <h1 className="mt-1 font-display text-3xl font-extrabold text-pine-900 sm:text-4xl">
              {data.event.title}
            </h1>
            {(data.event.eventDate || data.event.budget) && (
              <p className="mt-2 text-xs font-semibold tracking-wider text-ink-600 uppercase">
                {[data.event.eventDate, data.event.budget]
                  .filter(Boolean)
                  .join("  ·  ")}
              </p>
            )}

            {data.confirmed ? (
              <div className="mt-6 rounded-2xl border-2 border-pine-800 bg-pine-900 px-6 py-5 text-cream-50">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border-2 border-gold-500 bg-crimson-600 text-cream-50">
                  <UiIcon name="check" className="h-6 w-6" />
                </div>
                <p className="mt-3 font-display text-2xl font-bold text-gold-300">
                  ¡Confirmación registrada!
                </p>
                <p className="mt-1.5 text-sm text-cream-200">
                  Tu nombre ya figura con tilde en la sala pública. Guarda el
                  secreto hasta Nochebuena.
                </p>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-gold-500/80 bg-gold-100/70 px-5 py-6">
                <p className="text-sm leading-relaxed font-medium text-pine-900">
                  Confirma con un toque que ya recibiste tu correo y sabes a
                  quién debes regalarle en esta Navidad.
                </p>

                {error && (
                  <p className="mt-3 rounded-xl border border-crimson-600 bg-crimson-100 px-3.5 py-2 text-xs font-semibold text-crimson-700">
                    {error}
                  </p>
                )}

                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleConfirm()}
                  className="btn-letterpress mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border-2 border-crimson-700 bg-crimson-600 px-7 py-4 text-sm font-extrabold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-60 sm:w-auto"
                >
                  <UiIcon name="check" className="h-5 w-5" />
                  <span>
                    {submitting
                      ? "Confirmando..."
                      : "Sí, confirmo mi Amigo Invisible"}
                  </span>
                </button>
              </div>
            )}

            <div className="my-6 flex items-center justify-center gap-3">
              <span className="h-0.5 w-14 rounded-full bg-gold-500/70" />
              <HollySprig className="h-7 w-18" />
              <span className="h-0.5 w-14 rounded-full bg-gold-500/70" />
            </div>

            {/* Public Confirmation Tracker */}
            <div className="text-left">
              <div className="flex items-center justify-between text-xs font-bold tracking-wider text-pine-900 uppercase">
                <span>Estado del grupo</span>
                <span className="text-crimson-600">
                  {confirmedCount} de {totalCount} confirmaron
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-cream-300 bg-cream-200">
                <div
                  className="h-full rounded-full bg-pine-800 transition-all duration-500"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {data.participantStatuses.map((person) => (
                  <span
                    key={person.name}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold ${
                      person.confirmed
                        ? "border-pine-800 bg-pine-900 text-cream-50"
                        : "border-cream-300 bg-cream-100 text-ink-600"
                    }`}
                  >
                    {person.confirmed ? (
                      <UiIcon name="check" className="h-3.5 w-3.5 text-gold-300" />
                    ) : (
                      <span className="h-2 w-2 rounded-full bg-gold-500" />
                    )}
                    <span>{person.name}</span>
                  </span>
                ))}
              </div>
            </div>

            <div className="mt-7">
              <Link
                href={`/sala/${encodeURIComponent(data.event.code)}`}
                className="btn-letterpress inline-flex items-center gap-2 rounded-full border border-pine-900 bg-pine-900 px-6 py-3 text-xs font-bold tracking-wider text-gold-300 uppercase hover:bg-pine-800"
              >
                <ChristmasStar className="h-3.5 w-3.5 text-gold-300" />
                <span>Ver Sala Pública de Navidad</span>
                <UiIcon name="arrowRight" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <div className="pointer-events-none relative z-10 -mb-px w-full">
        <WinterPineSkyline
          className="block h-16 w-full sm:h-20"
          bottomColor="#0C291F"
        />
      </div>
    </div>
  );
}

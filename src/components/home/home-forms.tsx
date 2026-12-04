"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import {
  InteractiveGiftBox,
  InteractiveJingleBells,
} from "@/components/christmas/interactive-ornaments";
import {
  CandyCaneBow,
  ChristmasStar,
  ChristmasWreath,
  PineCornerOrnament,
  UiIcon,
} from "@/components/christmas/ornaments";

export function HomeForms() {
  const router = useRouter();

  // Create event state
  const [title, setTitle] = useState("");
  const [eventDate, setEventDate] = useState("24 de diciembre");
  const [startsAtLocal, setStartsAtLocal] = useState("2026-12-24T23:59");
  const [notes, setNotes] = useState("");
  const [pin, setPin] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  // Join existing event state
  const [joinCode, setJoinCode] = useState("");
  const [joinError, setJoinError] = useState<string | null>(null);

  async function handleCreateSubmit(e: React.FormEvent) {
    e.preventDefault();
    setCreateError(null);
    setCreating(true);

    try {
      const startsAtIso = startsAtLocal
        ? new Date(startsAtLocal).toISOString()
        : null;

      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          eventDate,
          startsAt: startsAtIso,
          notes,
          pin,
        }),
      });

      const data = (await response.json()) as { code?: string; error?: string };
      if (!response.ok || !data.code) {
        setCreateError(data.error || "No pudimos crear el sorteo.");
        setCreating(false);
        return;
      }

      router.push(`/evento/${encodeURIComponent(data.code)}/admin`);
    } catch {
      setCreateError("Ocurrió un problema de conexión. Intenta nuevamente.");
      setCreating(false);
    }
  }

  function handleNavigateExisting(destination: "sala" | "admin") {
    const cleaned = joinCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!cleaned) {
      setJoinError("Ingresa un código de sala, por ejemplo NOEL-4821.");
      return;
    }
    setJoinError(null);
    if (destination === "sala") {
      router.push(`/sala/${encodeURIComponent(cleaned)}`);
    } else {
      router.push(`/evento/${encodeURIComponent(cleaned)}/admin`);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
      {/* Primary Create Card — Cozy Rounded Stationery with Festive Wreath */}
      <section className="animate-editorial-up delay-75 stationery-card relative p-3 lg:col-span-7">
        <div className="relative rounded-3xl border border-gold-500/70 bg-cream-50 px-6 py-8 sm:px-9 sm:py-9">
          <PineCornerOrnament className="pointer-events-none absolute top-2.5 left-2.5 h-11 w-11" />
          <PineCornerOrnament className="pointer-events-none absolute top-2.5 right-2.5 h-11 w-11 -scale-x-100" />

          <div className="mb-7 flex flex-col items-center gap-4 text-center sm:flex-row sm:items-center sm:text-left">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-cream-300 bg-pine-100">
              <ChristmasWreath className="h-14 w-14" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-100 px-3 py-1 text-[11px] font-bold tracking-wider text-gold-600 uppercase">
                <ChristmasStar className="h-3 w-3 text-crimson-600" />
                <span>Nuevo Sorteo Navideño</span>
              </span>
              <h2 className="mt-1.5 font-display text-3xl font-bold text-pine-900">
                Arma tu celebración
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-ink-600">
                Completa los datos del encuentro y elige tu clave. Luego
                cargarás a cada invitado con su correo.
              </p>
            </div>
          </div>

          <form onSubmit={handleCreateSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="event-title"
                className="block text-xs font-semibold tracking-wide text-pine-900 uppercase"
              >
                Nombre del evento *
              </label>
              <input
                id="event-title"
                type="text"
                required
                minLength={2}
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej. Navidad Familia Gómez 2026"
                className="input-editorial mt-2 w-full rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="event-date"
                  className="block text-xs font-semibold tracking-wide text-pine-900 uppercase"
                >
                  Texto de fecha (para el correo)
                </label>
                <input
                  id="event-date"
                  type="text"
                  maxLength={60}
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="Ej. 24 de diciembre, 23:59"
                  className="input-editorial mt-2 w-full rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="event-starts-at"
                  className="block text-xs font-semibold tracking-wide text-pine-900 uppercase"
                >
                  Inicio exacto (cronómetro)
                </label>
                <input
                  id="event-starts-at"
                  type="datetime-local"
                  value={startsAtLocal}
                  onChange={(e) => setStartsAtLocal(e.target.value)}
                  className="input-editorial mt-2 w-full rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm text-ink-900 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="event-notes"
                className="block text-xs font-semibold tracking-wide text-pine-900 uppercase"
              >
                Nota opcional para el correo
              </label>
              <textarea
                id="event-notes"
                rows={2}
                maxLength={240}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej. Traer el regalo envuelto sin nombre, solo con una pista."
                className="input-editorial mt-2 w-full resize-none rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-cream-300 bg-cream-100 p-4">
              <label
                htmlFor="event-pin"
                className="flex items-center gap-2 text-xs font-semibold tracking-wide text-pine-900 uppercase"
              >
                <UiIcon name="lock" className="h-3.5 w-3.5 text-crimson-600" />
                <span>Clave del organizador *</span>
              </label>
              <input
                id="event-pin"
                type="password"
                required
                minLength={4}
                maxLength={32}
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="Mínimo 4 caracteres (para gestionar y revelar)"
                className="input-editorial mt-2 w-full rounded-xl border border-cream-300 bg-cream-50 px-4 py-3 text-sm text-ink-900 placeholder:text-ink-600/60 focus:border-pine-800 focus:outline-none"
              />
            </div>

            {createError && (
              <div
                role="alert"
                className="rounded-xl border border-crimson-600 bg-crimson-100 px-4 py-3 text-sm font-medium text-crimson-700"
              >
                {createError}
              </div>
            )}

            <button
              type="submit"
              disabled={creating}
              className="btn-letterpress group flex w-full cursor-pointer items-center justify-center gap-2.5 rounded-full border border-crimson-700 bg-crimson-600 px-6 py-4 text-sm font-bold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span>
                {creating ? "Preparando sorteo..." : "Crear sorteo navideño"}
              </span>
              <UiIcon
                name="arrowRight"
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              />
            </button>
          </form>
        </div>
      </section>

      {/* Right Column: Join Room + Cozy Holiday Steps Card */}
      <div className="space-y-6 lg:col-span-5">
        <section className="animate-editorial-up delay-150 stationery-card p-3">
          <div className="rounded-3xl border border-cream-300 bg-cream-50 px-6 py-7">
            <div className="flex items-center gap-3.5">
              <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-cream-300 bg-crimson-100">
                <InteractiveJingleBells className="h-11 w-11" />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-gold-600 uppercase">
                  ¿Ya tienes un código?
                </p>
                <h3 className="mt-0.5 font-display text-2xl font-bold text-pine-900">
                  Entrar a una sala
                </h3>
              </div>
            </div>

            <p className="mt-3 text-sm text-ink-600">
              Ingresa el código de tu evento para ir directo a la revelación en
              vivo o volver al panel organizador.
            </p>

            <div className="mt-4">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Ej. NOEL-4821"
                aria-label="Código del sorteo"
                className="input-editorial w-full rounded-xl border border-cream-300 bg-cream-100 px-4 py-3 text-center font-mono text-base font-bold tracking-[0.18em] text-pine-900 uppercase placeholder:font-sans placeholder:font-normal placeholder:tracking-normal placeholder:text-ink-600/60 focus:border-pine-800 focus:bg-cream-50 focus:outline-none"
              />
            </div>

            {joinError && (
              <p className="mt-2 text-xs font-medium text-crimson-600">
                {joinError}
              </p>
            )}

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleNavigateExisting("sala")}
                className="btn-letterpress flex cursor-pointer items-center justify-center gap-2 rounded-full border border-pine-900 bg-pine-900 px-4 py-3 text-xs font-bold tracking-wider text-cream-50 uppercase hover:bg-pine-800"
              >
                <UiIcon name="screen" className="h-4 w-4 text-gold-300" />
                <span>Sala en vivo</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavigateExisting("admin")}
                className="btn-letterpress flex cursor-pointer items-center justify-center gap-2 rounded-full border border-pine-800 bg-cream-50 px-4 py-3 text-xs font-bold tracking-wider text-pine-900 uppercase hover:bg-pine-100"
              >
                <UiIcon name="lock" className="h-4 w-4" />
                <span>Panel admin</span>
              </button>
            </div>
          </div>
        </section>

        <section className="animate-editorial-up delay-225 stationery-card-dark p-3 text-cream-50">
          <div className="rounded-3xl border border-gold-500/65 px-6 py-7">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold tracking-wider text-gold-300 uppercase">
                  Cómo se vive la noche
                </p>
                <h3 className="mt-0.5 font-display text-2xl font-bold text-cream-50">
                  Tres momentos mágicos
                </h3>
              </div>
              <CandyCaneBow className="h-12 w-12 shrink-0" />
            </div>

            <ol className="mt-5 space-y-4">
              <li className="flex items-start gap-3.5 rounded-2xl bg-pine-950/70 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-500 bg-crimson-600 font-display text-sm font-bold text-cream-50">
                  1
                </span>
                <div>
                  <p className="font-display text-base font-bold text-cream-50">
                    Carga privada y sorteo ciego
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-cream-200/85">
                    Cargas los correos de todos. Nadie se toca a sí mismo y el
                    resultado queda oculto incluso para ti.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3.5 rounded-2xl bg-pine-950/70 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-500 bg-pine-800 font-display text-sm font-bold text-gold-300">
                  2
                </span>
                <div>
                  <p className="font-display text-base font-bold text-cream-50">
                    Postal navideña por correo
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-cream-200/85">
                    Cada invitado recibe su tarjeta privada con el nombre de a
                    quién debe regalar en Navidad.
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-3.5 rounded-2xl bg-pine-950/70 p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold-500 bg-gold-500 font-display text-sm font-bold text-pine-950">
                  3
                </span>
                <div>
                  <p className="font-display text-base font-bold text-cream-50">
                    Prendas y revelación con QR
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-cream-200/85">
                    En Nochebuena cada persona cumple su prenda y el sobre se
                    abre al mismo instante en la TV y en todos los celulares.
                  </p>
                </div>
              </li>
            </ol>

            <div className="mt-5 flex items-center justify-center gap-3 rounded-2xl border border-gold-500/40 bg-pine-950 px-4 py-3">
              <InteractiveGiftBox className="h-12 w-12 shrink-0" />
              <p className="text-xs leading-snug text-cream-200">
                <strong className="text-gold-300">Adornos vivos:</strong>{" "}
                presiona los pinos nevados para sacudir la nieve, o toca las
                estrellas, bolas, campanas y regalos.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

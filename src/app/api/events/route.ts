import { NextResponse } from "next/server";
import { z } from "zod";
import { hashOrganizerPin, setOrganizerCookie } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { generateRoomCode } from "@/lib/domain/code";

const createEventSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Escribe un nombre para el evento.")
    .max(80, "El nombre es demasiado largo."),
  budget: z.string().trim().max(60).optional().default(""),
  eventDate: z.string().trim().max(60).optional().default(""),
  startsAt: z.string().trim().optional().nullable(),
  notes: z.string().trim().max(240).optional().default(""),
  pin: z
    .string()
    .trim()
    .min(4, "La clave debe tener al menos 4 caracteres.")
    .max(32, "La clave es demasiado larga."),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = createEventSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos invalidos." },
        { status: 400 }
      );
    }

    const repo = getRepository();
    const pinHash = hashOrganizerPin(parsed.data.pin);

    let parsedStartsAt: Date | null = null;
    if (parsed.data.startsAt) {
      const candidate = new Date(parsed.data.startsAt);
      if (!Number.isNaN(candidate.getTime())) {
        parsedStartsAt = candidate;
      }
    }

    let created = null;
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = generateRoomCode();
      const existing = await repo.findEventByCode(code);
      if (!existing) {
        created = await repo.createEvent({
          code,
          title: parsed.data.title,
          budget: parsed.data.budget || null,
          eventDate: parsed.data.eventDate || null,
          startsAt: parsedStartsAt,
          notes: parsed.data.notes || null,
          organizerPinHash: pinHash,
        });
        break;
      }
    }

    if (!created) {
      return NextResponse.json(
        { error: "No se pudo generar un codigo unico. Intenta de nuevo." },
        { status: 500 }
      );
    }

    await setOrganizerCookie(created.code, created.organizerPinHash);

    return NextResponse.json(
      {
        code: created.code,
        title: created.title,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/events error:", error);
    return NextResponse.json(
      { error: "No pudimos crear el sorteo. Intenta nuevamente." },
      { status: 500 }
    );
  }
}

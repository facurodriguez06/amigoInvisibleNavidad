import { NextResponse } from "next/server";
import { z } from "zod";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";

const addParticipantSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Ingresa un nombre de al menos 2 caracteres.")
    .max(60, "El nombre es demasiado largo."),
  email: z
    .string()
    .trim()
    .email("Ingresa un correo electronico valido.")
    .max(120),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code: rawCode } = await context.params;
    const code = normalizeRoomCode(rawCode);
    const repo = getRepository();
    const event = await repo.findEventByCode(code);

    if (!event) {
      return NextResponse.json(
        { error: "Sorteo no encontrado." },
        { status: 404 }
      );
    }

    const authenticated = await isOrganizerAuthenticated(
      event.code,
      event.organizerPinHash
    );
    if (!authenticated) {
      return NextResponse.json({ error: "No autorizado." }, { status: 401 });
    }

    if (event.status !== "DRAFT") {
      return NextResponse.json(
        {
          error:
            "El sorteo ya se realizo y no se pueden agregar mas participantes.",
        },
        { status: 409 }
      );
    }

    const body: unknown = await request.json();
    const parsed = addParticipantSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Datos invalidos." },
        { status: 400 }
      );
    }

    const participant = await repo.addParticipant({
      eventId: event.id,
      name: parsed.data.name,
      email: parsed.data.email,
    });

    return NextResponse.json(
      {
        participant: {
          id: participant.id,
          name: participant.name,
          email: participant.email,
          emailStatus: participant.emailStatus,
          emailError: participant.emailError,
          emailSentAt: participant.emailSentAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    const pgCode =
      typeof error === "object" && error !== null && "code" in error
        ? String((error as { code?: unknown }).code)
        : "";
    if (pgCode === "23505") {
      return NextResponse.json(
        { error: "Ese correo ya esta cargado en este sorteo." },
        { status: 409 }
      );
    }
    console.error("POST /api/events/[code]/participants error:", error);
    return NextResponse.json(
      { error: "No se pudo agregar al participante." },
      { status: 500 }
    );
  }
}

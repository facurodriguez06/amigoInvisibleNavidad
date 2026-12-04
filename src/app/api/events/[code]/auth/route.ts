import { NextResponse } from "next/server";
import { z } from "zod";
import {
  clearOrganizerCookie,
  setOrganizerCookie,
  verifyOrganizerPin,
} from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";

const authSchema = z.object({
  pin: z.string().trim().min(1, "Ingresa la clave del organizador."),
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
        { error: "No encontramos un sorteo con ese codigo." },
        { status: 404 }
      );
    }

    const body: unknown = await request.json();
    const parsed = authSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Clave invalida." },
        { status: 400 }
      );
    }

    const valid = verifyOrganizerPin(parsed.data.pin, event.organizerPinHash);
    if (!valid) {
      return NextResponse.json(
        { error: "Clave incorrecta. Verifica e intenta nuevamente." },
        { status: 401 }
      );
    }

    await setOrganizerCookie(event.code, event.organizerPinHash);
    return NextResponse.json({ ok: true, code: event.code });
  } catch (error) {
    console.error("POST /api/events/[code]/auth error:", error);
    return NextResponse.json(
      { error: "Error al verificar la clave." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params;
  const code = normalizeRoomCode(rawCode);
  await clearOrganizerCookie(code);
  return NextResponse.json({ ok: true });
}

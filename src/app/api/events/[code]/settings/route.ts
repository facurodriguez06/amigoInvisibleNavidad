import { NextResponse } from "next/server";
import { z } from "zod";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";

const updateSettingsSchema = z.object({
  daresEnabled: z.boolean(),
  customDares: z
    .array(z.string().trim().min(4).max(160))
    .max(30)
    .default([]),
});

export async function PATCH(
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

    const body: unknown = await request.json();
    const parsed = updateSettingsSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Configuración de prendas inválida." },
        { status: 400 }
      );
    }

    const uniqueCustom = Array.from(
      new Set(parsed.data.customDares.map((d) => d.trim()).filter(Boolean))
    );

    const updated = await repo.updateEventDareSettings(
      event.id,
      parsed.data.daresEnabled,
      uniqueCustom
    );

    return NextResponse.json({
      ok: true,
      daresEnabled: updated.daresEnabled,
      customDares: updated.customDares,
    });
  } catch (error) {
    console.error("PATCH /api/events/[code]/settings error:", error);
    return NextResponse.json(
      { error: "No pudimos guardar las prendas." },
      { status: 500 }
    );
  }
}

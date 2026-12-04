import { NextResponse } from "next/server";
import { z } from "zod";
import { isOrganizerAuthenticated } from "@/lib/auth/session";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";

const updateSettingsSchema = z.object({
  daresEnabled: z.boolean().optional(),
  customDares: z
    .array(z.string().trim().min(4).max(160))
    .max(30)
    .optional(),
  startsAt: z.string().trim().optional().nullable(),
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

    let updated = event;

    if (
      parsed.data.daresEnabled !== undefined ||
      parsed.data.customDares !== undefined
    ) {
      const nextEnabled = parsed.data.daresEnabled ?? event.daresEnabled;
      const nextCustom = parsed.data.customDares
        ? Array.from(
            new Set(
              parsed.data.customDares.map((d) => d.trim()).filter(Boolean)
            )
          )
        : event.customDares;
      updated = await repo.updateEventDareSettings(
        event.id,
        nextEnabled,
        nextCustom
      );
    }

    if (parsed.data.startsAt !== undefined) {
      let nextStartsAt: Date | null = null;
      if (parsed.data.startsAt) {
        const candidate = new Date(parsed.data.startsAt);
        if (Number.isNaN(candidate.getTime())) {
          return NextResponse.json(
            { error: "Fecha y hora de inicio inválida." },
            { status: 400 }
          );
        }
        nextStartsAt = candidate;
      }
      updated = await repo.updateEventSchedule(event.id, nextStartsAt);
    }

    return NextResponse.json({
      ok: true,
      daresEnabled: updated.daresEnabled,
      customDares: updated.customDares,
      startsAt: updated.startsAt,
    });
  } catch (error) {
    console.error("PATCH /api/events/[code]/settings error:", error);
    return NextResponse.json(
      { error: "No pudimos guardar las prendas." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { z } from "zod";
import { getRepository } from "@/lib/db";
import { normalizeRoomCode } from "@/lib/domain/code";

const MAX_PHOTOS_PER_EVENT = 100;
const MAX_DATA_URL_LENGTH = 700_000; // ~500KB binary JPEG/WebP after client compression

const uploadPhotoSchema = z.object({
  authorName: z.string().trim().min(1).max(60),
  caption: z.string().trim().max(120).optional().nullable(),
  imageDataUrl: z
    .string()
    .min(100)
    .max(MAX_DATA_URL_LENGTH)
    .refine(
      (val) => /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(val),
      "Formato de imagen no soportado."
    ),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code: rawCode } = await context.params;
    const code = normalizeRoomCode(rawCode);
    const repo = getRepository();
    const event = await repo.findEventByCode(code);

    if (!event) {
      return NextResponse.json(
        { error: "Sala no encontrada." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const photos = await repo.listPhotos(event.id);
    return NextResponse.json(
      { photos },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("GET /api/events/[code]/photos error:", error);
    return NextResponse.json(
      { error: "No pudimos cargar las fotos del álbum." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}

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
        { error: "Sala no encontrada." },
        { status: 404 }
      );
    }

    const existing = await repo.listPhotos(event.id);
    if (existing.length >= MAX_PHOTOS_PER_EVENT) {
      return NextResponse.json(
        {
          error: `El álbum alcanzó el límite de ${MAX_PHOTOS_PER_EVENT} fotos.`,
        },
        { status: 409 }
      );
    }

    const body: unknown = await request.json();
    const parsed = uploadPhotoSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Revisa tu nombre o elige una foto más liviana." },
        { status: 400 }
      );
    }

    const photo = await repo.addPhoto({
      eventId: event.id,
      authorName: parsed.data.authorName,
      caption: parsed.data.caption?.trim() || null,
      imageDataUrl: parsed.data.imageDataUrl,
    });

    return NextResponse.json(
      { photo },
      { status: 201, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("POST /api/events/[code]/photos error:", error);
    return NextResponse.json(
      { error: "No pudimos guardar la foto en el álbum." },
      { status: 500 }
    );
  }
}

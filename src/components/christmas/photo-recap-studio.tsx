"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { holidayMusicBox } from "@/lib/audio/holiday-chimes";
import type { RoomPhotoRecord } from "@/lib/domain/types";
import {
  compressImageFileToDataUrl,
  generateChristmasRecapVideo,
  type GeneratedRecapVideo,
} from "@/lib/video/christmas-recap";
import { ChristmasStar, UiIcon } from "./ornaments";

interface PhotoRecapStudioProps {
  code: string;
  eventTitle: string;
  isOrganizer: boolean;
  onClose: () => void;
  onPhotoCountChange?: (count: number) => void;
}

export function PhotoRecapStudio({
  code,
  eventTitle,
  isOrganizer,
  onClose,
  onPhotoCountChange,
}: PhotoRecapStudioProps) {
  const [photos, setPhotos] = useState<RoomPhotoRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [authorName, setAuthorName] = useState("");
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Video generation state
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [generatedVideo, setGeneratedVideo] =
    useState<GeneratedRecapVideo | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const currentYear = new Date().getFullYear();

  const fetchPhotos = useCallback(async () => {
    try {
      const res = await fetch(
        `/api/events/${encodeURIComponent(code)}/photos`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = (await res.json()) as { photos: RoomPhotoRecord[] };
      setPhotos(data.photos);
      onPhotoCountChange?.(data.photos.length);
    } finally {
      setLoading(false);
    }
  }, [code, onPhotoCountChange]);

  useEffect(() => {
    void fetchPhotos();
  }, [fetchPhotos]);

  useEffect(() => {
    return () => {
      if (generatedVideo?.url) {
        URL.revokeObjectURL(generatedVideo.url);
      }
    };
  }, [generatedVideo]);

  async function handleFilesSelected(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError(null);
    setUploadStatus(null);

    const safeAuthor = authorName.trim() || "Invitado";
    setUploading(true);
    let uploadedCount = 0;

    try {
      const fileArray = Array.from(files);
      for (const file of fileArray) {
        setUploadStatus(
          `Subiendo foto ${uploadedCount + 1} de ${fileArray.length}...`
        );
        const compressed = await compressImageFileToDataUrl(file);
        const res = await fetch(
          `/api/events/${encodeURIComponent(code)}/photos`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              authorName: safeAuthor,
              caption: caption.trim() || null,
              imageDataUrl: compressed,
            }),
          }
        );

        const data = (await res.json()) as {
          photo?: RoomPhotoRecord;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || "No se pudo subir la foto.");
        }
        uploadedCount++;
      }

      setCaption("");
      setUploadStatus(
        uploadedCount === 1
          ? "¡Foto guardada en el álbum!"
          : `¡${uploadedCount} fotos guardadas en el álbum!`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Error al subir las fotos."
      );
    } finally {
      if (uploadedCount > 0) await fetchPhotos().catch(() => {});
      setUploading(false);
      if (cameraInputRef.current) cameraInputRef.current.value = "";
      if (galleryInputRef.current) galleryInputRef.current.value = "";
    }
  }

  async function handleDeletePhoto(photoId: number) {
    setError(null);
    const res = await fetch(
      `/api/events/${encodeURIComponent(code)}/photos/${photoId}`,
      { method: "DELETE" }
    );
    if (!res.ok) {
      setError("No se pudo eliminar la foto.");
      return;
    }
    await fetchPhotos();
  }

  async function handleGenerateVideo() {
    if (photos.length === 0 || generating) return;
    setError(null);
    setGenerating(true);
    setProgress(0);

    // Pause background music box so only the video's soundtrack plays
    holidayMusicBox.stop();

    if (generatedVideo?.url) {
      URL.revokeObjectURL(generatedVideo.url);
      setGeneratedVideo(null);
    }

    try {
      const result = await generateChristmasRecapVideo({
        eventTitle,
        year: currentYear,
        photos,
        onProgress: (pct) => setProgress(pct),
      });
      setGeneratedVideo(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No pudimos generar el video navideño."
      );
    } finally {
      setGenerating(false);
    }
  }

  function handleDownloadVideo() {
    if (!generatedVideo) return;
    const safeTitle = eventTitle
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const a = document.createElement("a");
    a.href = generatedVideo.url;
    a.download = `feliz-navidad-${currentYear}-${safeTitle || "recuerdo"}.${generatedVideo.extension}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="animate-modal-backdrop fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-pine-950/90 p-3 sm:p-6"
    >
      <div className="animate-modal-panel my-auto w-full max-w-4xl rounded-[2rem] border-2 border-gold-500 bg-cream-50 p-2.5 text-ink-900 shadow-2xl sm:p-3">
        <div className="max-h-[88vh] overflow-y-auto rounded-[1.5rem] border border-gold-500/80 bg-cream-50 px-5 py-6 sm:px-8 sm:py-7">
          {/* Modal Header */}
          <div className="flex items-start justify-between gap-4 border-b border-cream-300 pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-600 px-3 py-0.5 text-[10px] font-extrabold tracking-wider text-cream-50 uppercase">
                <ChristmasStar className="h-3 w-3 text-gold-300" />
                <span>Álbum y Video · Navidad {currentYear}</span>
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-pine-900 sm:text-3xl">
                Fotos de {eventTitle}
              </h2>
              <p className="mt-0.5 text-xs text-ink-600 sm:text-sm">
                Todos pueden sacar o subir fotos desde su celular. Al final,
                crea el video recuerdo con música navideña y descarga el archivo.
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar álbum"
              className="shrink-0 cursor-pointer rounded-full border border-cream-300 bg-cream-100 p-2 text-ink-700 transition-colors hover:border-crimson-600 hover:text-crimson-600"
            >
              <UiIcon name="close" className="h-4 w-4" />
            </button>
          </div>

          {/* Upload Controls */}
          <div className="mt-5 rounded-2xl border border-gold-500/70 bg-cream-100 p-4 sm:p-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-pine-900 uppercase">
                  Tu nombre
                </label>
                <input
                  type="text"
                  maxLength={60}
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ej. Facu"
                  className="input-editorial mt-1 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-ink-900 focus:border-pine-800 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] font-extrabold tracking-wider text-pine-900 uppercase">
                  Frase opcional para la foto
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="Ej. Brindis de medianoche"
                  className="input-editorial mt-1 w-full rounded-xl border border-cream-300 bg-cream-50 px-3.5 py-2.5 text-sm text-ink-900 focus:border-pine-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Hidden file inputs */}
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => void handleFilesSelected(e.target.files)}
              className="hidden"
            />
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => void handleFilesSelected(e.target.files)}
              className="hidden"
            />

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={uploading}
                onClick={() => cameraInputRef.current?.click()}
                className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-5 py-2.5 text-xs font-extrabold tracking-wider text-cream-50 uppercase hover:bg-crimson-500 disabled:opacity-50"
              >
                <UiIcon name="camera" className="h-4 w-4" />
                <span>Sacar foto ahora</span>
              </button>

              <button
                type="button"
                disabled={uploading}
                onClick={() => galleryInputRef.current?.click()}
                className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-pine-900 bg-pine-900 px-5 py-2.5 text-xs font-extrabold tracking-wider text-cream-50 uppercase hover:bg-pine-800 disabled:opacity-50"
              >
                <UiIcon name="plus" className="h-4 w-4 text-gold-300" />
                <span>Subir de la galería (varias)</span>
              </button>

              {uploadStatus && (
                <span className="text-xs font-bold text-pine-800">
                  {uploadStatus}
                </span>
              )}
            </div>

            {error && (
              <p className="mt-3 rounded-xl border border-crimson-600/40 bg-crimson-600/10 px-3.5 py-2 text-xs font-semibold text-crimson-700">
                {error}
              </p>
            )}
          </div>

          {/* Video Generator Section */}
          <div className="mt-5 rounded-2xl border-2 border-gold-500 bg-pine-950 p-4 text-cream-50 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[11px] font-extrabold tracking-[0.18em] text-gold-300 uppercase">
                  Video Recuerdo · Feliz Navidad {currentYear}
                </p>
                <p className="mt-1 text-sm text-cream-100">
                  Junta las{" "}
                  <strong className="text-gold-300">
                    {photos.length}{" "}
                    {photos.length === 1 ? "foto" : "fotos"}
                  </strong>{" "}
                  del álbum en un video con música navideña.
                </p>
              </div>

              <button
                type="button"
                disabled={photos.length === 0 || generating}
                onClick={() => void handleGenerateVideo()}
                className="btn-letterpress inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-full border border-gold-300 bg-gold-500 px-6 py-3 text-xs font-extrabold tracking-wider text-pine-950 uppercase hover:bg-gold-300 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <UiIcon name="video" className="h-4 w-4" />
                <span>
                  {generating
                    ? `Creando video (${progress}%)...`
                    : generatedVideo
                      ? "Volver a crear video"
                      : `Crear video Navidad ${currentYear}`}
                </span>
              </button>
            </div>

            {generating && (
              <div className="mt-4">
                <div className="h-2.5 w-full overflow-hidden rounded-full border border-gold-500/40 bg-pine-900">
                  <div
                    className="h-full rounded-full bg-gold-500 transition-all duration-150"
                    style={{ width: `${progress}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-cream-200/80">
                  Mantén esta pestaña visible hasta que termine de generarse el video.
                </p>
              </div>
            )}

            {generatedVideo && !generating && (
              <div className="mt-4 rounded-xl border border-gold-500/60 bg-pine-900 p-3.5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-semibold text-gold-300">
                    Video listo ({generatedVideo.durationSec}s · HD con música
                    navideña)
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadVideo}
                    className="btn-letterpress inline-flex cursor-pointer items-center gap-2 rounded-full border border-crimson-700 bg-crimson-600 px-5 py-2.5 text-xs font-extrabold tracking-wider text-cream-50 uppercase hover:bg-crimson-500"
                  >
                    <UiIcon name="download" className="h-4 w-4" />
                    <span>Descargar video</span>
                  </button>
                </div>
                <video
                  ref={videoRef}
                  src={generatedVideo.url}
                  controls
                  playsInline
                  className="mx-auto max-h-72 w-full rounded-lg border border-gold-500/40 bg-pine-950"
                />
                <label className="mt-3 flex flex-wrap items-center gap-2 text-sm text-cream-100">
                  Ir a una foto
                  <select
                    defaultValue=""
                    className="rounded-md border border-gold-500/60 bg-pine-950 px-3 py-1.5 text-cream-50"
                    onChange={(event) => {
                      const select = event.currentTarget;
                      if (videoRef.current && select.value !== "") {
                        videoRef.current.currentTime = Number(select.value) + 0.5;
                      }
                      select.value = "";
                    }}
                  >
                    <option value="" disabled>Elegir foto</option>
                    {generatedVideo.photoStartTimes.map((time, index) => (
                      <option key={time} value={time}>Foto {index + 1}</option>
                    ))}
                  </select>
                </label>
              </div>
            )}
          </div>

          {/* Shared Photo Gallery */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold tracking-[0.16em] text-pine-900 uppercase">
                Fotos subidas ({photos.length})
              </h3>
              <button
                type="button"
                onClick={() => void fetchPhotos()}
                className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-pine-800 hover:text-crimson-600"
              >
                <UiIcon name="refresh" className="h-3.5 w-3.5" />
                <span>Actualizar</span>
              </button>
            </div>

            {loading ? (
              <p className="mt-4 text-center text-sm text-ink-600">
                Cargando álbum...
              </p>
            ) : photos.length === 0 ? (
              <div className="mt-3 rounded-2xl border border-dashed border-gold-500/70 bg-cream-100 px-6 py-8 text-center">
                <p className="font-display text-lg font-bold text-pine-900">
                  Todavía no hay fotos en el álbum
                </p>
                <p className="mt-1 text-xs text-ink-600">
                  Saca la primera foto de la noche o sube varias desde tu
                  celular para armar el video de Navidad {currentYear}.
                </p>
              </div>
            ) : (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative overflow-hidden rounded-xl border border-gold-500/70 bg-cream-100 p-1.5 shadow-2xs"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={photo.imageDataUrl}
                      alt={photo.caption || `Foto de ${photo.authorName}`}
                      className="aspect-4/3 w-full rounded-lg object-cover"
                    />
                    <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold text-pine-900">
                          {photo.caption || photo.authorName}
                        </p>
                        {photo.caption && (
                          <p className="truncate text-[10px] text-ink-600">
                            Por {photo.authorName}
                          </p>
                        )}
                      </div>
                      {isOrganizer && (
                        <button
                          type="button"
                          onClick={() => void handleDeletePhoto(photo.id)}
                          title="Eliminar foto"
                          className="shrink-0 cursor-pointer rounded-full p-1 text-ink-600 hover:bg-crimson-600/10 hover:text-crimson-600"
                        >
                          <UiIcon name="trash" className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

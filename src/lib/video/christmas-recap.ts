import type { RoomPhotoRecord } from "@/lib/domain/types";

/**
 * Compresses a browser image File (camera capture or gallery pick) into a
 * lightweight JPEG data URL (max 1280px longest edge) for fast uploads.
 */
export async function compressImageFileToDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImage(objectUrl);
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D no disponible.");

    ctx.fillStyle = "#FFFDF8";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL("image/jpeg", 0.78);
    if (dataUrl.length > 650_000) {
      dataUrl = canvas.toDataURL("image/jpeg", 0.62);
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("No se pudo cargar la imagen."));
    img.src = src;
  });
}

function pickSupportedMimeType(): { mimeType: string; extension: string } {
  const candidates = [
    { mimeType: "video/mp4;codecs=avc1.42E01E,mp4a.40.2", extension: "mp4" },
    { mimeType: "video/mp4", extension: "mp4" },
    { mimeType: "video/webm;codecs=vp9,opus", extension: "webm" },
    { mimeType: "video/webm;codecs=vp8,opus", extension: "webm" },
    { mimeType: "video/webm", extension: "webm" },
  ];
  for (const c of candidates) {
    if (
      typeof MediaRecorder !== "undefined" &&
      MediaRecorder.isTypeSupported(c.mimeType)
    ) {
      return c;
    }
  }
  return { mimeType: "", extension: "webm" };
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Public-domain Jingle Bells + We Wish You a Merry Christmas medley for the video soundtrack
const SOUNDTRACK_NOTES: readonly [number | null, number | null, number][] = [
  // We Wish You a Merry Christmas (warm celesta)
  [60, 48, 0.5],
  [65, 53, 0.5],
  [65, null, 0.25],
  [67, null, 0.25],
  [65, null, 0.25],
  [64, null, 0.25],
  [62, 50, 0.5],
  [62, null, 0.5],
  [62, 55, 0.5],
  [67, 55, 0.5],
  [67, null, 0.25],
  [69, null, 0.25],
  [67, null, 0.25],
  [65, null, 0.25],
  [64, 48, 0.5],
  [60, null, 0.5],
  [60, 48, 0.5],
  [69, 57, 0.5],
  [69, null, 0.25],
  [71, null, 0.25],
  [69, null, 0.25],
  [67, null, 0.25],
  [65, 53, 0.5],
  [62, 50, 0.5],
  [60, 55, 0.25],
  [60, null, 0.25],
  [62, 55, 0.5],
  [67, 55, 0.5],
  [64, 52, 0.5],
  [65, 53, 1.0],
  // Jingle Bells chorus
  [64, 48, 0.45],
  [64, null, 0.45],
  [64, 55, 0.9],
  [64, 48, 0.45],
  [64, null, 0.45],
  [64, 55, 0.9],
  [64, 48, 0.45],
  [67, null, 0.45],
  [60, 52, 0.65],
  [62, null, 0.25],
  [64, 48, 1.4],
  [65, 53, 0.45],
  [65, null, 0.45],
  [65, 53, 0.65],
  [65, null, 0.25],
  [65, 48, 0.45],
  [64, null, 0.45],
  [64, 52, 0.45],
  [64, null, 0.45],
  [67, 55, 0.45],
  [67, null, 0.45],
  [65, 55, 0.45],
  [62, null, 0.45],
  [60, 48, 1.5],
];

function scheduleSoundtrack(
  ctx: AudioContext,
  dest: AudioNode,
  totalSec: number
) {
  const start = ctx.currentTime + 0.08;
  const end = start + totalSec;
  let t = start;
  let idx = 0;

  while (t < end - 0.15) {
    const [melody, bass, dur] = SOUNDTRACK_NOTES[idx % SOUNDTRACK_NOTES.length];
    idx++;

    const playVoice = (midi: number, vol: number, isBass: boolean) => {
      const osc = ctx.createOscillator();
      const over = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = isBass ? "triangle" : "sine";
      osc.frequency.setValueAtTime(midiToFreq(midi), t);

      over.type = "triangle";
      over.frequency.setValueAtTime(
        isBass ? midiToFreq(midi) * 0.5 : midiToFreq(midi) * 2,
        t
      );
      overGain.gain.setValueAtTime(isBass ? 0.22 : 0.14, t);

      const noteLen = Math.min(dur * 0.95, end - t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(
        0.0001,
        t + Math.max(0.16, noteLen)
      );

      osc.connect(gain);
      over.connect(overGain);
      overGain.connect(gain);
      gain.connect(dest);

      osc.start(t);
      over.start(t);
      osc.stop(t + noteLen + 0.05);
      over.stop(t + noteLen + 0.05);
    };

    if (melody !== null) playVoice(melody, 0.22, false);
    if (bass !== null) playVoice(bass, 0.11, true);
    t += dur;
  }
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  color: string
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export interface GeneratedRecapVideo {
  blob: Blob;
  url: string;
  extension: string;
  durationSec: number;
}

/**
 * Generates a 1280x720 HD Christmas keepsake video directly in the browser
 * combining all shared family photos, Polaroid animations, snowfall,
 * synthesized Christmas music, and a "¡Feliz Navidad {year}!" finale.
 */
export async function generateChristmasRecapVideo(params: {
  eventTitle: string;
  year?: number;
  photos: readonly RoomPhotoRecord[];
  onProgress?: (pct: number) => void;
}): Promise<GeneratedRecapVideo> {
  const { eventTitle, photos, onProgress } = params;
  const year = params.year ?? new Date().getFullYear();

  if (photos.length === 0) {
    throw new Error("Agrega al menos una foto para crear el video.");
  }
  if (typeof MediaRecorder === "undefined") {
    throw new Error(
      "Tu navegador no soporta grabación de video. Prueba desde Chrome, Edge o Safari moderno."
    );
  }

  // Preload all photo HTMLImageElements
  const loadedImages = await Promise.all(
    photos.map(async (p) => ({
      record: p,
      img: await loadImage(p.imageDataUrl),
    }))
  );

  const W = 1280;
  const H = 720;
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D no disponible.");

  const INTRO_SEC = 2.6;
  const PHOTO_SEC = 3.0;
  const OUTRO_SEC = 3.6;
  const totalSec = INTRO_SEC + loadedImages.length * PHOTO_SEC + OUTRO_SEC;

  // Prepare deterministic flat snowflakes
  const flakes = Array.from({ length: 56 }, (_, i) => ({
    x: ((i * 197) % W),
    y: ((i * 113) % H),
    r: 2 + (i % 4),
    speedY: 28 + (i % 5) * 12,
    drift: (i % 2 === 0 ? 1 : -1) * (8 + (i % 4) * 4),
    alpha: 0.35 + (i % 4) * 0.14,
  }));

  // Set up Web Audio Christmas soundtrack captured into MediaStream
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  const audioCtx = AudioCtx ? new AudioCtx() : null;
  const audioDest = audioCtx ? audioCtx.createMediaStreamDestination() : null;

  if (audioCtx && audioDest) {
    if (audioCtx.state === "suspended") {
      await audioCtx.resume();
    }
    scheduleSoundtrack(audioCtx, audioDest, totalSec);
  }

  const videoStream = canvas.captureStream(30);
  const combinedTracks = [
    ...videoStream.getVideoTracks(),
    ...(audioDest ? audioDest.stream.getAudioTracks() : []),
  ];
  const combinedStream = new MediaStream(combinedTracks);

  const { mimeType, extension } = pickSupportedMimeType();
  const recorder = new MediaRecorder(
    combinedStream,
    mimeType
      ? { mimeType, videoBitsPerSecond: 3_200_000 }
      : { videoBitsPerSecond: 3_200_000 }
  );

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) chunks.push(e.data);
  };

  const recordingFinished = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType || "video/webm" }));
    };
    recorder.onerror = () => {
      reject(new Error("Ocurrió un error grabando el video navideño."));
    };
  });

  const drawBackdrop = (tSec: number) => {
    // Deep pine green flat backdrop
    ctx.fillStyle = "#133B2D";
    ctx.fillRect(0, 0, W, H);

    // Subtle darker pine top & bottom framing bands
    ctx.fillStyle = "#0C291F";
    ctx.fillRect(0, 0, W, 22);
    ctx.fillRect(0, H - 22, W, 22);

    // Double champagne-gold decorative frame
    ctx.strokeStyle = "#DFA938";
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 28, 28, W - 56, H - 56, 26);
    ctx.stroke();

    // Falling flat snowflakes
    for (const f of flakes) {
      const y = (f.y + tSec * f.speedY) % H;
      const x = (f.x + Math.sin(tSec * 1.1 + f.y) * f.drift + W) % W;
      ctx.fillStyle = `rgba(255, 253, 248, ${f.alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Corner gold stars
    drawFourPointStar(ctx, 72, 72, 12, 4.5, "#F4D483");
    drawFourPointStar(ctx, W - 72, 72, 12, 4.5, "#F4D483");
    drawFourPointStar(ctx, 72, H - 72, 12, 4.5, "#F4D483");
    drawFourPointStar(ctx, W - 72, H - 72, 12, 4.5, "#F4D483");
  };

  const renderFrame = (tSec: number) => {
    drawBackdrop(tSec);

    if (tSec < INTRO_SEC) {
      // === INTRO CARD ===
      const p = Math.min(1, tSec / 0.6);
      const fadeOut =
        tSec > INTRO_SEC - 0.45 ? Math.max(0, (INTRO_SEC - tSec) / 0.45) : 1;
      ctx.save();
      ctx.globalAlpha = p * fadeOut;

      // Cream editorial plaque
      drawRoundedRect(ctx, 190, 145, W - 380, H - 290, 32);
      ctx.fillStyle = "#FFFDF8";
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#DFA938";
      ctx.stroke();

      // Crimson top pill
      drawRoundedRect(ctx, W / 2 - 190, 195, 380, 44, 22);
      ctx.fillStyle = "#C4253B";
      ctx.fill();
      ctx.fillStyle = "#FFFDF8";
      ctx.font = "800 18px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`RECUERDO DE NAVIDAD · ${year}`, W / 2, 224);

      // Event title
      ctx.fillStyle = "#133B2D";
      ctx.font = "800 62px Georgia, serif";
      ctx.fillText(eventTitle, W / 2, 345, W - 460);

      // Gold divider + star
      ctx.fillStyle = "#DFA938";
      ctx.fillRect(W / 2 - 140, 386, 110, 3);
      ctx.fillRect(W / 2 + 30, 386, 110, 3);
      drawFourPointStar(ctx, W / 2, 387, 15, 5.5, "#C4253B");

      ctx.fillStyle = "#4A5A52";
      ctx.font = "600 26px sans-serif";
      ctx.fillText("Amigo Invisible · Álbum de la noche", W / 2, 455);

      ctx.fillStyle = "#9F1B2F";
      ctx.font = "700 20px sans-serif";
      ctx.fillText(
        `${loadedImages.length} ${loadedImages.length === 1 ? "momento capturado" : "momentos capturados"}`,
        W / 2,
        505
      );

      ctx.restore();
      return;
    }

    const photosEnd = INTRO_SEC + loadedImages.length * PHOTO_SEC;
    if (tSec < photosEnd) {
      // === PHOTO POLAROID SLIDES ===
      const rel = tSec - INTRO_SEC;
      const slideIdx = Math.min(
        loadedImages.length - 1,
        Math.floor(rel / PHOTO_SEC)
      );
      const localT = rel - slideIdx * PHOTO_SEC;
      const { record, img } = loadedImages[slideIdx];

      const progress = localT / PHOTO_SEC;
      const fadeIn = slideIdx === 0 ? Math.min(1, localT / 0.3) : 1;
      const fadeOut = slideIdx === loadedImages.length - 1
        ? Math.min(1, (PHOTO_SEC - localT) / 0.3)
        : 1;

      const pad = 16;
      const fit = Math.min(1080 / img.naturalWidth, 510 / img.naturalHeight);
      const photoW = img.naturalWidth * fit;
      const photoH = img.naturalHeight * fit;
      const cardW = Math.max(320, photoW + pad * 2);
      const cardH = photoH + pad + 76;
      const cardX = -cardW / 2;
      const cardY = -cardH / 2;
      const footerY = cardY + cardH;
      const footerLeft = cardX + pad;
      const counter = `${slideIdx + 1} / ${loadedImages.length}`;

      ctx.save();
      ctx.globalAlpha = fadeIn * fadeOut;
      ctx.translate(W / 2, H / 2);
      ctx.rotate((slideIdx % 2 === 0 ? -1 : 1) * 0.012);
      // Animate the entire card within the frame so the photo never gets clipped.
      const scale = 0.97 + 0.03 * (1 - (1 - progress) ** 2);
      ctx.scale(scale, scale);

      // Soft flat shadow offset
      ctx.fillStyle = "rgba(8, 24, 18, 0.45)";
      drawRoundedRect(ctx, cardX + 10, cardY + 14, cardW, cardH, 24);
      ctx.fill();

      // Polaroid cream card
      ctx.fillStyle = "#FFFDF8";
      drawRoundedRect(ctx, cardX, cardY, cardW, cardH, 24);
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#DFA938";
      ctx.stroke();

      ctx.drawImage(img, -photoW / 2, cardY + pad, photoW, photoH);

      ctx.textAlign = "right";
      ctx.fillStyle = "#C4253B";
      ctx.font = "800 18px sans-serif";
      const counterWidth = ctx.measureText(counter).width;
      ctx.fillText(counter, cardX + cardW - pad, footerY - 38);

      ctx.textAlign = "left";
      ctx.fillStyle = "#133B2D";
      ctx.font = "800 24px Georgia, serif";
      const label = record.caption || `Foto de ${record.authorName}`;
      const captionWidth = cardW - pad * 2 - counterWidth - 20;
      ctx.fillText(label, footerLeft, footerY - (record.caption ? 44 : 38), captionWidth);

      if (record.caption) {
        ctx.fillStyle = "#6B5E4C";
        ctx.font = "600 16px sans-serif";
        ctx.fillText(`Por ${record.authorName}`, footerLeft, footerY - 20, captionWidth);
      }

      ctx.restore();
      return;
    }

    // === GRAND FINALE: ¡FELIZ NAVIDAD {YEAR}! ===
    const outroT = tSec - photosEnd;
    const p = Math.min(1, outroT / 0.65);

    ctx.save();
    ctx.globalAlpha = p;

    drawRoundedRect(ctx, 160, 120, W - 320, H - 240, 34);
    ctx.fillStyle = "#FFFDF8";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#DFA938";
    ctx.stroke();

    // Crimson celebration badge
    drawRoundedRect(ctx, W / 2 - 150, 168, 300, 44, 22);
    ctx.fillStyle = "#C4253B";
    ctx.fill();
    ctx.fillStyle = "#FFFDF8";
    ctx.font = "800 18px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("AMIGO INVISIBLE", W / 2, 197);

    // Huge ¡Feliz Navidad {year}!
    ctx.fillStyle = "#133B2D";
    ctx.font = "800 76px Georgia, serif";
    ctx.fillText(`¡Feliz Navidad ${year}!`, W / 2, 330, W - 400);

    // Decorative stars & gold line
    ctx.fillStyle = "#DFA938";
    ctx.fillRect(W / 2 - 180, 375, 140, 3);
    ctx.fillRect(W / 2 + 40, 375, 140, 3);
    drawFourPointStar(ctx, W / 2, 376, 18, 6.5, "#C4253B");

    ctx.fillStyle = "#9F1B2F";
    ctx.font = "700 34px Georgia, serif";
    ctx.fillText(eventTitle, W / 2, 445, W - 420);

    ctx.fillStyle = "#4A5A52";
    ctx.font = "600 22px sans-serif";
    ctx.fillText("Gracias por compartir otra Nochebuena juntos", W / 2, 505);

    ctx.restore();
  };

  const interrupted = () => new Error(
    "Se interrumpió la grabación. Volvé a generar el video y mantené esta pestaña visible hasta que termine."
  );
  let frameId = 0;
  let handleVisibilityChange = () => {};
  let blob: Blob;

  try {
    if (document.hidden) throw interrupted();

    recorder.start(250);
    const startPerf = performance.now();
    let previousFrame = startPerf;
    const renderingFinished = new Promise<void>((resolve, reject) => {
      handleVisibilityChange = () => {
        if (document.hidden) reject(interrupted());
      };
      document.addEventListener("visibilitychange", handleVisibilityChange);

      const step = () => {
        try {
          const now = performance.now();
          // A suspended tab can resume after the timeline has already skipped photos.
          if (document.hidden || now - previousFrame > 1000) throw interrupted();
          previousFrame = now;

          const elapsedSec = (now - startPerf) / 1000;
          renderFrame(Math.min(elapsedSec, totalSec - 0.01));
          onProgress?.(Math.min(99, Math.round((elapsedSec / totalSec) * 100)));

          if (elapsedSec >= totalSec) {
            resolve();
          } else {
            frameId = requestAnimationFrame(step);
          }
        } catch (error) {
          reject(error);
        }
      };

      step();
    });

    // Stop immediately on recorder errors or an unexpected end of the capture.
    await Promise.race([
      renderingFinished,
      recordingFinished.then(() => {
        throw new Error("La grabación terminó antes de mostrar todas las fotos.");
      }),
    ]);

    recorder.stop();
    blob = await recordingFinished;
    if (!blob.size) throw new Error("La grabación quedó vacía. Volvé a generar el video.");
  } finally {
    document.removeEventListener("visibilitychange", handleVisibilityChange);
    cancelAnimationFrame(frameId);
    if (recorder.state !== "inactive") recorder.stop();
    for (const track of combinedTracks) track.stop();
    if (audioCtx) void audioCtx.close().catch(() => {});
  }

  onProgress?.(100);

  return {
    blob,
    url: URL.createObjectURL(blob),
    extension,
    durationSec: Math.round(totalSec),
  };
}

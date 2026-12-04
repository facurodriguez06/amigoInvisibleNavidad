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

      const fadeIn = Math.min(1, localT / 0.45);
      const fadeOut =
        localT > PHOTO_SEC - 0.45
          ? Math.max(0, (PHOTO_SEC - localT) / 0.45)
          : 1;
      const alpha = fadeIn * fadeOut;

      const angle = (slideIdx % 2 === 0 ? -1 : 1) * 0.018;
      const zoom = 1 + (localT / PHOTO_SEC) * 0.065;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(W / 2, H / 2);
      ctx.rotate(angle);

      // Polaroid frame dimensions
      const cardW = 860;
      const cardH = 580;
      const cardX = -cardW / 2;
      const cardY = -cardH / 2;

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

      // Photo aperture
      const pad = 26;
      const photoX = cardX + pad;
      const photoY = cardY + pad;
      const photoW = cardW - pad * 2;
      const photoH = cardH - 118;

      ctx.save();
      drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 14);
      ctx.clip();

      // Object-cover math + Ken Burns gentle zoom
      const imgAspect = img.width / img.height;
      const boxAspect = photoW / photoH;
      let drawW = photoW;
      let drawH = photoH;
      if (imgAspect > boxAspect) {
        drawH = photoH * zoom;
        drawW = drawH * imgAspect;
      } else {
        drawW = photoW * zoom;
        drawH = drawW / imgAspect;
      }
      ctx.drawImage(
        img,
        photoX + (photoW - drawW) / 2,
        photoY + (photoH - drawH) / 2,
        drawW,
        drawH
      );
      ctx.restore();

      // Caption footer inside Polaroid
      ctx.textAlign = "left";
      ctx.fillStyle = "#133B2D";
      ctx.font = "800 24px Georgia, serif";
      const label = record.caption
        ? `${record.caption}`
        : `Foto de ${record.authorName}`;
      ctx.fillText(label, photoX + 4, cardY + cardH - 46, photoW - 180);

      if (record.caption) {
        ctx.fillStyle = "#6B5E4C";
        ctx.font = "600 16px sans-serif";
        ctx.fillText(`Por ${record.authorName}`, photoX + 4, cardY + cardH - 22);
      }

      // Slide counter pill on bottom-right of Polaroid
      ctx.textAlign = "right";
      ctx.fillStyle = "#C4253B";
      ctx.font = "800 18px sans-serif";
      ctx.fillText(
        `${slideIdx + 1} / ${loadedImages.length}`,
        photoX + photoW - 4,
        cardY + cardH - 36
      );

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

  recorder.start(250);
  const startPerf = performance.now();

  await new Promise<void>((resolve) => {
    const step = () => {
      const elapsedSec = (performance.now() - startPerf) / 1000;
      const pct = Math.min(99, Math.round((elapsedSec / totalSec) * 100));
      onProgress?.(pct);

      if (elapsedSec >= totalSec) {
        renderFrame(totalSec - 0.01);
        resolve();
        return;
      }

      renderFrame(elapsedSec);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

  recorder.stop();
  const blob = await recordingFinished;

  if (audioCtx) {
    void audioCtx.close().catch(() => {});
  }
  onProgress?.(100);

  return {
    blob,
    url: URL.createObjectURL(blob),
    extension,
    durationSec: Math.round(totalSec),
  };
}

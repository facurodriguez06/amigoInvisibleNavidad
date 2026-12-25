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

function fitPhoto(img: HTMLImageElement, maxWidth: number, maxHeight: number) {
  const scale = Math.min(maxWidth / img.naturalWidth, maxHeight / img.naturalHeight);
  return { width: img.naturalWidth * scale, height: img.naturalHeight * scale };
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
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

  const photosEnd = INTRO_SEC + loadedImages.length * PHOTO_SEC;
  const backdrops = new WeakMap<HTMLImageElement, HTMLCanvasElement>();
  const previousFrameCanvas = document.createElement("canvas");
  previousFrameCanvas.width = W;
  previousFrameCanvas.height = H;
  const previousCtx = previousFrameCanvas.getContext("2d");
  let lastScene = -2;
  let transitionStart = -1;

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

  const drawBackdrop = (img: HTMLImageElement) => {
    let backdrop = backdrops.get(img);
    if (!backdrop) {
      const thumbnail = document.createElement("canvas");
      thumbnail.width = 160;
      thumbnail.height = 90;
      const thumbnailCtx = thumbnail.getContext("2d");
      if (thumbnailCtx) {
        const cover = Math.max(192 / img.naturalWidth, 122 / img.naturalHeight);
        const width = img.naturalWidth * cover;
        const height = img.naturalHeight * cover;
        thumbnailCtx.filter = "blur(8px)";
        thumbnailCtx.drawImage(img, (160 - width) / 2, (90 - height) / 2, width, height);
        backdrops.set(img, thumbnail);
        backdrop = thumbnail;
      }
    }

    ctx.fillStyle = "#171613";
    ctx.fillRect(0, 0, W, H);
    if (backdrop) ctx.drawImage(backdrop, 0, 0, W, H);
    const wash = ctx.createLinearGradient(0, 0, W, H);
    wash.addColorStop(0, "rgba(19, 17, 15, 0.92)");
    wash.addColorStop(0.55, "rgba(28, 24, 21, 0.68)");
    wash.addColorStop(1, "rgba(19, 17, 15, 0.91)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
  };

  const drawPhoto = (img: HTMLImageElement, x: number, y: number, width: number, height: number) => {
    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = "#f3e9d8";
    ctx.fillRect(x - 3, y - 3, width + 6, height + 6);
    ctx.restore();
    ctx.drawImage(img, x, y, width, height);
  };

  const drawTitle = (img: HTMLImageElement, closing: boolean) => {
    const { width, height } = fitPhoto(img, 570, 530);
    drawPhoto(img, 902 - width / 2, H / 2 - height / 2, width, height);

    const x = 72;
    const title = closing ? "Feliz Navidad" : eventTitle;
    let fontSize = 66;
    ctx.font = `italic ${fontSize}px Georgia, serif`;
    let lines = wrapText(ctx, title, 515);
    while (lines.length > 4 && fontSize > 34) {
      fontSize -= 4;
      ctx.font = `italic ${fontSize}px Georgia, serif`;
      lines = wrapText(ctx, title, 515);
    }

    const lineHeight = fontSize * 1.12;
    const top = H / 2 - (lines.length - 1) * lineHeight / 2;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f8efe2";
    lines.forEach((line, index) => ctx.fillText(line, x, top + index * lineHeight, 515));

    ctx.fillStyle = "#dcb890";
    ctx.font = "600 19px system-ui, sans-serif";
    ctx.fillText(closing ? eventTitle : `NOCHEBUENA  /  ${year}`, x, top - 72, 510);
    ctx.fillRect(x, top + (lines.length - 1) * lineHeight + 48, 54, 2);
  };

  const drawSlide = (index: number, progress: number) => {
    const { img, record } = loadedImages[index];
    const portrait = img.naturalWidth < img.naturalHeight;
    const label = record.caption || record.authorName;
    const scale = 0.97 + 0.03 * (1 - (1 - progress) ** 2);
    const { width, height } = fitPhoto(img, portrait ? 630 : 1152, portrait ? 610 : 568);
    const photoW = width * scale;
    const photoH = height * scale;
    const centerX = portrait ? 832 : W / 2;
    drawPhoto(img, centerX - photoW / 2, (portrait ? 360 : 324) - photoH / 2, photoW, photoH);

    ctx.fillStyle = "#f8efe2";
    ctx.textAlign = portrait ? "left" : "center";
    ctx.textBaseline = portrait ? "middle" : "alphabetic";
    const x = portrait ? 80 : W / 2;
    ctx.font = portrait ? "italic 46px Georgia, serif" : "italic 30px Georgia, serif";
    if (portrait) {
      const lines = wrapText(ctx, label, 390);
      const y = H / 2 - (lines.length - 1) * 27;
      lines.forEach((line, index) => ctx.fillText(line, x, y + index * 54, 390));
      if (record.caption) {
        ctx.font = "18px system-ui, sans-serif";
        ctx.fillStyle = "#dcb890";
        ctx.fillText(record.authorName, x, y + (lines.length - 1) * 54 + 44, 390);
      }
    } else {
      ctx.fillText(label, x, record.caption ? 656 : 672, 1090);
      if (record.caption) {
        ctx.font = "17px system-ui, sans-serif";
        ctx.fillStyle = "#dcb890";
        ctx.fillText(record.authorName, x, 684, 1090);
      }
    }
  };

  const renderFrame = (tSec: number) => {
    const scene = tSec < INTRO_SEC ? -1 : Math.min(
      loadedImages.length,
      Math.floor((tSec - INTRO_SEC) / PHOTO_SEC)
    );
    if (scene !== lastScene && previousCtx && lastScene !== -2) {
      previousCtx.drawImage(canvas, 0, 0);
      transitionStart = tSec;
    }
    lastScene = scene;

    const closing = tSec >= photosEnd;
    const index = Math.max(0, Math.min(scene, loadedImages.length - 1));
    const { img } = loadedImages[index];
    drawBackdrop(img);
    if (scene === -1 || closing) {
      drawTitle(img, closing);
    } else {
      drawSlide(index, (tSec - INTRO_SEC) / PHOTO_SEC - scene);
    }

    const transition = (tSec - transitionStart) / 0.36;
    if (transition < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - transition;
      ctx.drawImage(previousFrameCanvas, 0, 0);
      ctx.restore();
    }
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

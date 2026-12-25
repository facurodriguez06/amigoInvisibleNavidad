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

function pickSupportedMimeType() {
  const candidates = [
    "video/mp4;codecs=avc1.42E01F,mp4a.40.2",
    "video/webm;codecs=vp8,opus",
    "video/webm;codecs=vp9,opus",
    "video/webm",
    "video/mp4",
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
}

const VIDEO_EXTENSIONS: Readonly<Record<string, string>> = {
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/x-matroska": "mkv",
};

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
  ctx: BaseAudioContext,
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
  photoStartTimes: readonly number[];
}

/**
 * Generates a 1280x720 HD Christmas keepsake video directly in the browser
 * combining all shared family photos, animated lights, snowfall,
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

  const loadedImages = await Promise.all(
    photos.map((photo) => loadImage(photo.imageDataUrl))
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

  const lights = Array.from({ length: 14 }, (_, i) => ({
    x: 20 + (i % 7) * 38,
    side: i < 7 ? 1 : -1,
    phase: i * 1.79,
    color: i % 3 === 0 ? "#ff8786" : "#ffd694",
  }));
  const snow = Array.from({ length: 48 }, (_, i) => ({
    x: (i * 193) % W,
    y: (i * 137) % H,
    speed: 12 + (i % 6) * 6,
    radius: 0.75 + (i % 4) * 0.45,
    phase: i * 2.4,
  }));

  // Render the existing arrangement ahead of time so the live audio graph
  // only plays a single buffer while the browser draws and encodes video.
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  const OfflineAudioCtx =
    window.OfflineAudioContext ||
    (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
      .webkitOfflineAudioContext;
  const sampleRate = 32_000;
  const offlineAudio = AudioCtx && OfflineAudioCtx
    ? new OfflineAudioCtx(1, Math.ceil(totalSec * sampleRate), sampleRate)
    : null;
  if (offlineAudio) {
    scheduleSoundtrack(offlineAudio, offlineAudio.destination, totalSec);
  }
  const soundtrack = await offlineAudio?.startRendering();
  const audioCtx = AudioCtx ? new AudioCtx() : null;
  const audioDest = audioCtx?.createMediaStreamDestination();
  const audioSource = soundtrack && audioCtx && audioDest
    ? audioCtx.createBufferSource()
    : null;
  if (audioSource && soundtrack && audioDest) {
    audioSource.buffer = soundtrack;
    audioSource.connect(audioDest);
  }

  const fps = 30;
  const videoStream = canvas.captureStream(fps);
  const combinedTracks = [
    ...videoStream.getVideoTracks(),
    ...(audioDest?.stream.getAudioTracks() ?? []),
  ];
  const combinedStream = new MediaStream(combinedTracks);

  const mimeType = pickSupportedMimeType();
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: 3_200_000,
  });

  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size > 0) chunks.push(event.data);
  };

  const recordingFinished = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      const actualType = chunks[0]?.type || recorder.mimeType || mimeType || "";
      const container = actualType.split(";")[0].trim().toLowerCase();
      resolve(new Blob(chunks, { type: container }));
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

    ctx.fillStyle = "#12251f";
    ctx.fillRect(0, 0, W, H);
    if (backdrop) ctx.drawImage(backdrop, 0, 0, W, H);
    const wash = ctx.createLinearGradient(0, 0, W, H);
    wash.addColorStop(0, "rgba(9, 33, 27, 0.93)");
    wash.addColorStop(0.55, "rgba(20, 40, 28, 0.77)");
    wash.addColorStop(1, "rgba(58, 15, 26, 0.91)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
  };

  const drawHolidayLights = (tSec: number) => {
    ctx.save();
    ctx.fillStyle = "#ffeede";
    for (const flake of snow) {
      const y = (flake.y + tSec * flake.speed) % H;
      const x = flake.x + Math.sin(tSec * 0.65 + flake.phase) * 14;
      ctx.globalAlpha = 0.18 + 0.25 * (y / H);
      ctx.beginPath();
      ctx.arc(x, y, flake.radius, 0, 2 * Math.PI);
      ctx.fill();
    }

    for (const side of [1, -1]) {
      ctx.save();
      ctx.translate(side === 1 ? 0 : W, 0);
      ctx.scale(side, 1);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#55765a";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, 44);
      ctx.quadraticCurveTo(150, 96, 270, -10);
      ctx.stroke();

      for (const light of lights) {
        if (light.side !== side) continue;
        const p = light.x / 270;
        const y = 44 * (1 - p) ** 2 + 192 * (1 - p) * p - 10 * p ** 2;
        const sway = Math.sin(tSec * 1.8 + light.phase);
        const glow = 0.65 + 0.35 * Math.sin(tSec * 3 + light.phase);
        ctx.globalAlpha = 1;
        ctx.strokeStyle = "#9b845f";
        ctx.beginPath();
        ctx.moveTo(light.x, y);
        ctx.lineTo(light.x + sway * 3, y + 9);
        ctx.stroke();

        ctx.save();
        ctx.globalAlpha = glow;
        ctx.shadowBlur = 18;
        ctx.shadowColor = light.color;
        ctx.fillStyle = light.color;
        ctx.beginPath();
        ctx.ellipse(light.x + sway * 3, y + 13, 3.3, 5, sway * 0.2, 0, 2 * Math.PI);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    ctx.restore();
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

  const drawTitle = (img: HTMLImageElement, closing: boolean, tSec: number) => {
    const { width, height } = fitPhoto(img, 570, 530);
    const introMotion = Math.min(1, tSec / 0.85);
    const offset = 38 * (1 - introMotion) ** 3;
    drawPhoto(img, 902 - width / 2 + offset, H / 2 - height / 2, width, height);
    ctx.save();
    ctx.globalAlpha = introMotion;
    ctx.translate(0, offset * 0.35);

    const x = 72;
    const title = closing ? "¡Feliz Navidad!" : eventTitle;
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
    ctx.fillRect(x, top + (lines.length - 1) * lineHeight + 48, 54 * introMotion, 2);
    ctx.restore();
  };

  const drawSlide = (img: HTMLImageElement, index: number, progress: number) => {
    const direction = index % 2 === 0 ? -1 : 1;
    const ease = 1 - (1 - progress) ** 3;
    const scale = 0.95 + 0.05 * ease;
    const { width, height } = fitPhoto(img, 1120, 604);
    ctx.save();
    ctx.translate(W / 2 + direction * (1 - ease) * 28, H / 2 + 14 * (1 - ease));
    ctx.rotate(direction * (1 - ease) * 0.024);
    ctx.scale(scale, scale);
    drawPhoto(img, -width / 2, -height / 2, width, height);
    ctx.restore();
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
    const img = loadedImages[index];
    drawBackdrop(img);
    drawHolidayLights(tSec);
    if (scene === -1 || closing) {
      drawTitle(img, closing, closing ? tSec - photosEnd : tSec);
    } else {
      drawSlide(img, index, (tSec - INTRO_SEC) / PHOTO_SEC - scene);
    }

    const transition = (tSec - transitionStart) / 0.44;
    if (transition < 1) {
      ctx.save();
      ctx.globalAlpha = (1 - transition) ** 2;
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
    if (audioCtx?.state === "suspended") await audioCtx.resume();
    if (document.hidden) throw interrupted();

    // Let the browser finalize a single file with its duration and seek metadata.
    recorder.start();
    if (audioSource) {
      audioSource.start();
    } else if (audioCtx && audioDest) {
      scheduleSoundtrack(audioCtx, audioDest, totalSec);
    }
    const startPerf = performance.now();
    let previousFrame = startPerf;
    let lastFrameIndex = -1;
    let lastProgress = -1;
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
          const frameIndex = Math.floor(elapsedSec * fps);
          if (frameIndex !== lastFrameIndex || elapsedSec >= totalSec) {
            renderFrame(Math.min(elapsedSec, totalSec - 0.01));
            lastFrameIndex = frameIndex;
          }
          const progress = Math.min(99, Math.round((elapsedSec / totalSec) * 100));
          if (progress !== lastProgress) {
            onProgress?.(progress);
            lastProgress = progress;
          }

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

  const extension = VIDEO_EXTENSIONS[blob.type];
  if (!extension) throw new Error("El navegador generó un formato de video incompatible.");
  onProgress?.(100);

  return {
    blob,
    url: URL.createObjectURL(blob),
    extension,
    durationSec: Math.round(totalSec),
    photoStartTimes: loadedImages.map((_, index) => INTRO_SEC + index * PHOTO_SEC),
  };
}

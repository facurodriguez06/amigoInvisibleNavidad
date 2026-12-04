"use client";

import React, { useEffect, useRef } from "react";

interface SnowFlake {
  x: number;
  y: number;
  size: number;
  speedY: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  rotation: number;
  rotSpeed: number;
  kind: "dot" | "diamond" | "crystal";
  color: string;
  alpha: number;
}

/**
 * 60fps flat-vector geometric snowfall canvas (zero gradients, zero blur).
 * Automatically pauses when tab is hidden and respects prefers-reduced-motion.
 */
export function SnowfallCanvas({
  density = 36,
  tone = "dark",
  className = "pointer-events-none fixed inset-0 z-0",
}: {
  density?: number;
  tone?: "dark" | "light";
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;

    const palette =
      tone === "dark"
        ? ["#FBF8F1", "#DEC078", "#EAE0CE"]
        : ["#C49A3D", "#1C4536", "#9B1B30"];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      width = rect.width || window.innerWidth;
      height = rect.height || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const flakes: SnowFlake[] = Array.from({ length: density }, (_, idx) => {
      const r = Math.random();
      const kind: SnowFlake["kind"] =
        r < 0.55 ? "dot" : r < 0.82 ? "diamond" : "crystal";
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          kind === "dot"
            ? 1.5 + Math.random() * 2.2
            : kind === "diamond"
              ? 3.2 + Math.random() * 3.2
              : 4.5 + Math.random() * 4,
        speedY: 14 + Math.random() * 26,
        swayAmp: 8 + Math.random() * 18,
        swayFreq: 0.4 + Math.random() * 0.7,
        phase: (idx * 1.37) % (Math.PI * 2),
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.6,
        kind,
        color: palette[idx % palette.length],
        alpha:
          tone === "dark"
            ? 0.22 + Math.random() * 0.42
            : 0.14 + Math.random() * 0.22,
      };
    });

    let lastTime = performance.now();

    const drawCrystal = (size: number) => {
      ctx.beginPath();
      for (let arm = 0; arm < 3; arm++) {
        const angle = (arm * Math.PI) / 3;
        const dx = Math.cos(angle) * size;
        const dy = Math.sin(angle) * size;
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
      }
      ctx.lineWidth = 1.1;
      ctx.stroke();
    };

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (document.visibilityState !== "visible") {
        lastTime = now;
        return;
      }

      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      for (const f of flakes) {
        f.y += f.speedY * dt;
        f.phase += f.swayFreq * dt;
        f.rotation += f.rotSpeed * dt;

        if (f.y > height + 16) {
          f.y = -14;
          f.x = Math.random() * width;
        }

        const drawX = f.x + Math.sin(f.phase) * f.swayAmp;

        ctx.save();
        ctx.translate(drawX, f.y);
        ctx.rotate(f.rotation);
        ctx.globalAlpha = f.alpha;

        if (f.kind === "dot") {
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.arc(0, 0, f.size, 0, Math.PI * 2);
          ctx.fill();
        } else if (f.kind === "diamond") {
          ctx.fillStyle = f.color;
          ctx.beginPath();
          ctx.moveTo(0, -f.size);
          ctx.lineTo(f.size * 0.6, 0);
          ctx.lineTo(0, f.size);
          ctx.lineTo(-f.size * 0.6, 0);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.strokeStyle = f.color;
          drawCrystal(f.size);
        }
        ctx.restore();
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [density, tone]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  color: string;
  rotation: number;
  rotSpeed: number;
  tilt: number;
  tiltSpeed: number;
  shape: "ribbon" | "star" | "diamond";
  life: number;
  maxLife: number;
}

/**
 * Crisp flat-paper holiday burst triggered whenever a Secret Santa envelope opens.
 * Physics-driven: initial radial impulse + gravity + air resistance + 3D paper tumble.
 */
export function CelebrationBurstCanvas({ triggerKey }: { triggerKey: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!triggerKey) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ["#9B1B30", "#C49A3D", "#DEC078", "#FBF8F1", "#275A47"];
    const originX = width * 0.5;
    const originY = height * 0.44;

    const pieces: ConfettiPiece[] = Array.from({ length: 78 }, (_, idx) => {
      const spreadAngle =
        -Math.PI * 0.5 + (Math.random() - 0.5) * Math.PI * 1.45;
      const speed = 260 + Math.random() * 520;
      const r = Math.random();
      const shape: ConfettiPiece["shape"] =
        r < 0.55 ? "ribbon" : r < 0.8 ? "star" : "diamond";

      return {
        x: originX + (Math.random() - 0.5) * 90,
        y: originY + (Math.random() - 0.5) * 40,
        vx: Math.cos(spreadAngle) * speed,
        vy: Math.sin(spreadAngle) * speed - 120,
        width: shape === "ribbon" ? 6 + Math.random() * 6 : 6 + Math.random() * 4,
        height: shape === "ribbon" ? 11 + Math.random() * 8 : 6 + Math.random() * 4,
        color: colors[idx % colors.length],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 11,
        tilt: Math.random() * Math.PI,
        tiltSpeed: 4 + Math.random() * 7,
        shape,
        life: 0,
        maxLife: 1.9 + Math.random() * 1.1,
      };
    });

    let rafId = 0;
    let lastTime = performance.now();

    const drawFourStar = (size: number) => {
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const radius = i % 2 === 0 ? size : size * 0.36;
        const a = (i * Math.PI) / 4;
        const px = Math.cos(a) * radius;
        const py = Math.sin(a) * radius;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      let aliveCount = 0;
      for (const p of pieces) {
        p.life += dt;
        if (p.life >= p.maxLife) continue;
        aliveCount++;

        // Gravity + air drag
        p.vy += 680 * dt;
        p.vx *= Math.pow(0.45, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.rotSpeed * dt;
        p.tilt += p.tiltSpeed * dt;

        const fadeOut =
          p.life > p.maxLife - 0.55
            ? Math.max(0, (p.maxLife - p.life) / 0.55)
            : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tilt))));
        ctx.globalAlpha = fadeOut;
        ctx.fillStyle = p.color;

        if (p.shape === "ribbon") {
          ctx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
        } else if (p.shape === "star") {
          drawFourStar(p.width * 0.9);
        } else {
          ctx.beginPath();
          ctx.moveTo(0, -p.width * 0.8);
          ctx.lineTo(p.width * 0.55, 0);
          ctx.lineTo(0, p.width * 0.8);
          ctx.lineTo(-p.width * 0.55, 0);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      if (aliveCount > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, width, height);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [triggerKey]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-40"
    />
  );
}

/**
 * Lush festive garland with evergreen pine scallops, red holly berries,
 * and warm twinkling rounded Christmas bulbs (100% flat color, zero gradients).
 */
export function FairyGarland({ className = "w-full h-12" }: { className?: string }) {
  const bulbs = [
    { x: 55, y: 20, alt: false, color: "#F4D483" },
    { x: 145, y: 29, alt: true, color: "#C4253B" },
    { x: 235, y: 20, alt: false, color: "#FFFDF8" },
    { x: 325, y: 27, alt: true, color: "#F4D483" },
    { x: 415, y: 22, alt: false, color: "#C4253B" },
    { x: 505, y: 29, alt: true, color: "#FFFDF8" },
    { x: 595, y: 18, alt: false, color: "#F4D483" },
    { x: 685, y: 28, alt: true, color: "#C4253B" },
    { x: 775, y: 22, alt: false, color: "#FFFDF8" },
    { x: 865, y: 29, alt: true, color: "#F4D483" },
    { x: 955, y: 20, alt: false, color: "#C4253B" },
    { x: 1045, y: 28, alt: true, color: "#FFFDF8" },
    { x: 1140, y: 21, alt: false, color: "#F4D483" },
  ];

  return (
    <svg
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Evergreen swag silhouette along top wire */}
      <path
        d="M0 0 H1200 V10 Q1050 28 900 10 Q750 28 600 10 Q450 28 300 10 Q150 28 0 10 Z"
        fill="#1D5340"
      />
      <path
        d="M0 6 Q150 32, 300 10 T600 10 T900 10 T1200 6"
        stroke="#DFA938"
        strokeWidth="1.6"
      />
      {bulbs.map((b) => (
        <g
          key={b.x}
          className={b.alt ? "animate-fairy-b" : "animate-fairy-a"}
        >
          <line
            x1={b.x}
            y1={b.y - 7}
            x2={b.x}
            y2={b.y}
            stroke="#DFA938"
            strokeWidth="1.2"
          />
          <rect
            x={b.x - 2.4}
            y={b.y - 2}
            width="4.8"
            height="3.2"
            rx="1"
            fill="#DFA938"
          />
          <ellipse cx={b.x} cy={b.y + 6.5} rx="4.5" ry="6.2" fill={b.color} />
          <circle cx={b.x - 1.3} cy={b.y + 4.5} r="1.2" fill="#FFFDF8" />
        </g>
      ))}
    </svg>
  );
}

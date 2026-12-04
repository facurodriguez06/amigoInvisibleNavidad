"use client";

import QRCode from "qrcode";
import React, { useEffect, useState } from "react";
import { ChristmasStar, UiIcon } from "./ornaments";

interface QrCardProps {
  code: string;
  compact?: boolean;
  darkFrame?: boolean;
}

export function QrCard({
  code,
  compact = false,
  darkFrame = false,
}: QrCardProps) {
  const [svgMarkup, setSvgMarkup] = useState<string>("");
  const [shareUrl, setShareUrl] = useState<string>(`/sala/${code}`);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      window.location.origin;
    const url = `${origin}/sala/${encodeURIComponent(code)}`;

    let cancelled = false;
    QRCode.toString(url, {
      type: "svg",
      margin: 2,
      width: compact ? 200 : 280,
      errorCorrectionLevel: "M",
      color: {
        dark: "#133B2D",
        light: "#FFFDF8",
      },
    })
      .then((svg) => {
        if (!cancelled) {
          setShareUrl(url);
          setSvgMarkup(svg);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setShareUrl(url);
          setSvgMarkup("");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [code, compact]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback ignored gracefully
    }
  }

  return (
    <div
      className={
        darkFrame
          ? "rounded-3xl border-2 border-gold-500 bg-cream-50 p-5 text-center text-ink-900 shadow-lg"
          : "rounded-3xl border border-gold-500 bg-cream-50 p-5 text-center text-ink-900"
      }
    >
      <div className="inline-flex items-center gap-2 rounded-full bg-gold-100 px-3.5 py-1 text-[11px] font-bold tracking-wider text-gold-600 uppercase">
        <ChristmasStar className="h-3 w-3 text-crimson-600" />
        <span>Escanea con tu celular</span>
        <ChristmasStar className="h-3 w-3 text-crimson-600" />
      </div>

      <div
        className={`mx-auto mt-3.5 flex items-center justify-center rounded-2xl border-2 border-cream-300 bg-cream-50 p-2.5 ${
          compact ? "h-48 w-48" : "h-60 w-60 sm:h-64 sm:w-64"
        }`}
      >
        {svgMarkup ? (
          <div
            className="h-full w-full [&>svg]:h-full [&>svg]:w-full"
            aria-label={`Código QR para la sala ${code}`}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : (
          <span className="text-xs text-ink-600">Generando QR...</span>
        )}
      </div>

      <p className="mt-3 inline-block rounded-full bg-pine-100 px-4 py-1 font-mono text-sm font-bold tracking-[0.2em] text-pine-900">
        {code}
      </p>

      <div className="mt-3.5 flex items-center justify-center">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-pine-800 bg-cream-100 px-4 py-2 text-xs font-bold tracking-wider text-pine-900 uppercase transition-colors hover:bg-pine-100"
        >
          <UiIcon name={copied ? "check" : "copy"} className="h-3.5 w-3.5" />
          <span>{copied ? "Enlace copiado" : "Copiar enlace"}</span>
        </button>
      </div>
    </div>
  );
}

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import nodemailer from "nodemailer";
import {
  buildChristmasEmail,
  buildReminderEmail,
  type ChristmasEmailParams,
  type ReminderEmailParams,
} from "./christmas-template";

export interface SendAssignmentEmailResult {
  status: "SENT" | "SIMULATED" | "FAILED";
  errorMessage: string | null;
}

const BANNER_CID = "christmasBanner";
let cachedBannerBase64: string | null | undefined;

function getBannerPath(): string {
  return path.join(process.cwd(), "public", "email-christmas-banner.jpg");
}

function getBannerBase64(): string | null {
  if (cachedBannerBase64 !== undefined) return cachedBannerBase64;
  const bannerPath = getBannerPath();
  if (!existsSync(bannerPath)) {
    cachedBannerBase64 = null;
    return null;
  }
  cachedBannerBase64 = readFileSync(bannerPath).toString("base64");
  return cachedBannerBase64;
}

export function isWebhookEmailConfigured(): boolean {
  return Boolean(process.env.EMAIL_WEBHOOK_URL?.trim());
}

export function isSmtpConfigured(): boolean {
  return (
    isWebhookEmailConfigured() ||
    Boolean(process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim())
  );
}

function createTransporter() {
  const host = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || "465");
  const secure = process.env.SMTP_SECURE !== "false";

  return nodemailer.createTransport({
    host,
    port,
    secure,
    connectionTimeout: 8000,
    greetingTimeout: 8000,
    socketTimeout: 12000,
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });
}

async function sendViaHttpsWebhook(
  recipientEmail: string,
  params: ChristmasEmailParams
): Promise<SendAssignmentEmailResult> {
  const webhookUrl = process.env.EMAIL_WEBHOOK_URL!.trim();
  const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET?.trim() || "";
  const bannerBase64 = getBannerBase64();

  const { subject, text, html } = buildChristmasEmail({
    ...params,
    bannerCid: bannerBase64 ? BANNER_CID : undefined,
  });

  try {
    const response = await fetch(webhookUrl, {
      method: "POST",
      redirect: "follow",
      signal: AbortSignal.timeout(15000),
      headers: {
        "Content-Type": "text/plain;charset=utf-8",
      },
      body: JSON.stringify({
        secret: webhookSecret,
        to: recipientEmail,
        subject,
        text,
        html,
        fromName: "Amigo Invisible de Navidad",
        bannerBase64,
        bannerCid: BANNER_CID,
      }),
    });

    const rawBody = await response.text();
    let parsed: { ok?: boolean; error?: string } | null = null;
    try {
      parsed = JSON.parse(rawBody) as { ok?: boolean; error?: string };
    } catch {
      // Non-JSON response (e.g., Google auth page if deployment isn't public)
    }

    if (!response.ok || !parsed?.ok) {
      return {
        status: "FAILED",
        errorMessage: (
          parsed?.error ||
          `Webhook respondió ${response.status}. Verifica que el Web App esté publicado para "Cualquier persona".`
        ).slice(0, 240),
      };
    }

    return {
      status: "SENT",
      errorMessage: null,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error de conexión con el webhook de correo";
    return {
      status: "FAILED",
      errorMessage: message.slice(0, 240),
    };
  }
}

export async function sendSecretSantaEmail(
  recipientEmail: string,
  params: ChristmasEmailParams
): Promise<SendAssignmentEmailResult> {
  // Prefer HTTPS webhook when configured (works on Render Free Tier where SMTP ports are blocked)
  if (isWebhookEmailConfigured()) {
    return sendViaHttpsWebhook(recipientEmail, params);
  }

  if (!process.env.SMTP_USER?.trim() || !process.env.SMTP_PASS?.trim()) {
    return {
      status: "SIMULATED",
      errorMessage: null,
    };
  }

  try {
    const transporter = createTransporter();
    const bannerPath = getBannerPath();
    const hasBanner = existsSync(bannerPath);

    const { subject, text, html } = buildChristmasEmail({
      ...params,
      bannerCid: hasBanner ? BANNER_CID : undefined,
    });

    const from =
      process.env.SMTP_FROM?.trim() ||
      `Amigo Invisible Navideño <${process.env.SMTP_USER!.trim()}>`;

    await transporter.sendMail({
      from,
      to: recipientEmail,
      subject,
      text,
      html,
      attachments: hasBanner
        ? [
            {
              filename: "navidad-banner.jpg",
              path: bannerPath,
              cid: BANNER_CID,
              contentDisposition: "inline",
            },
          ]
        : [],
    });

    return {
      status: "SENT",
      errorMessage: null,
    };
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Error desconocido al enviar correo";
    return {
      status: "FAILED",
      errorMessage: message.slice(0, 240),
    };
  }
}

export async function sendReminderEmail(
  recipientEmail: string,
  params: ReminderEmailParams
): Promise<SendAssignmentEmailResult> {
  const bannerBase64 = getBannerBase64();
  const { subject, text, html } = buildReminderEmail({
    ...params,
    bannerCid: bannerBase64 ? BANNER_CID : undefined,
  });

  if (isWebhookEmailConfigured()) {
    const webhookUrl = process.env.EMAIL_WEBHOOK_URL!.trim();
    const webhookSecret = process.env.EMAIL_WEBHOOK_SECRET?.trim() || "";
    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        redirect: "follow",
        signal: AbortSignal.timeout(15000),
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({
          secret: webhookSecret,
          to: recipientEmail,
          subject,
          text,
          html,
          fromName: "Amigo Invisible de Navidad",
          bannerBase64,
          bannerCid: BANNER_CID,
        }),
      });
      const rawBody = await response.text();
      let parsed: { ok?: boolean; error?: string } | null = null;
      try {
        parsed = JSON.parse(rawBody) as { ok?: boolean; error?: string };
      } catch {
        // Non-JSON response
      }
      if (!response.ok || !parsed?.ok) {
        return {
          status: "FAILED",
          errorMessage: (
            parsed?.error || `Webhook respondió ${response.status}.`
          ).slice(0, 240),
        };
      }
      return { status: "SENT", errorMessage: null };
    } catch (error) {
      return {
        status: "FAILED",
        errorMessage: (
          error instanceof Error
            ? error.message
            : "Error al conectar con el webhook"
        ).slice(0, 240),
      };
    }
  }

  if (!process.env.SMTP_USER?.trim() || !process.env.SMTP_PASS?.trim()) {
    return { status: "SIMULATED", errorMessage: null };
  }

  try {
    const transporter = createTransporter();
    const bannerPath = getBannerPath();
    const hasBanner = existsSync(bannerPath);
    const from =
      process.env.SMTP_FROM?.trim() ||
      `Amigo Invisible Navideño <${process.env.SMTP_USER!.trim()}>`;

    await transporter.sendMail({
      from,
      to: recipientEmail,
      subject,
      text,
      html,
      attachments: hasBanner
        ? [
            {
              filename: "navidad-banner.jpg",
              path: bannerPath,
              cid: BANNER_CID,
              contentDisposition: "inline",
            },
          ]
        : [],
    });
    return { status: "SENT", errorMessage: null };
  } catch (error) {
    return {
      status: "FAILED",
      errorMessage: (
        error instanceof Error ? error.message : "Error desconocido"
      ).slice(0, 240),
    };
  }
}

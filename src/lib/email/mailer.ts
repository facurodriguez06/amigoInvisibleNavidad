import nodemailer from "nodemailer";
import {
  buildChristmasEmail,
  type ChristmasEmailParams,
} from "./christmas-template";

export interface SendAssignmentEmailResult {
  status: "SENT" | "SIMULATED" | "FAILED";
  errorMessage: string | null;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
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
    auth: {
      user: process.env.SMTP_USER!.trim(),
      pass: process.env.SMTP_PASS!.trim(),
    },
  });
}

export async function sendSecretSantaEmail(
  recipientEmail: string,
  params: ChristmasEmailParams
): Promise<SendAssignmentEmailResult> {
  if (!isSmtpConfigured()) {
    return {
      status: "SIMULATED",
      errorMessage: null,
    };
  }

  try {
    const transporter = createTransporter();
    const { subject, text, html } = buildChristmasEmail(params);
    const from =
      process.env.SMTP_FROM?.trim() ||
      `Amigo Invisible Navideno <${process.env.SMTP_USER!.trim()}>`;

    await transporter.sendMail({
      from,
      to: recipientEmail,
      subject,
      text,
      html,
    });

    return {
      status: "SENT",
      errorMessage: null,
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Error desconocido al enviar correo";
    return {
      status: "FAILED",
      errorMessage: message.slice(0, 240),
    };
  }
}

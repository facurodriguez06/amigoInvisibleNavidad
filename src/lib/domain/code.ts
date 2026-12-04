import { randomInt } from "node:crypto";

const FESTIVE_PREFIXES = [
  "NOEL",
  "PINO",
  "ACEBO",
  "BRINDIS",
  "ESTRELLA",
  "ABETO",
  "LACRE",
  "CAMPANA",
] as const;

export function generateRoomCode(): string {
  const prefix = FESTIVE_PREFIXES[randomInt(0, FESTIVE_PREFIXES.length)];
  const suffix = String(randomInt(1000, 10000));
  return `${prefix}-${suffix}`;
}

export function normalizeRoomCode(rawCode: string): string {
  return rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
}

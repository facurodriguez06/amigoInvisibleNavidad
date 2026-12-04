import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_PREFIX = "navidad_org_";
const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 45; // 45 days (early Dec -> Jan)

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (secret && secret.length >= 16) {
    return secret;
  }
  return "dev-navidad-secret-change-in-production-2026";
}

export function hashOrganizerPin(pin: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(pin, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyOrganizerPin(pin: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = scryptSync(pin, salt, 64);
  const storedBuffer = Buffer.from(keyHex, "hex");
  if (derived.length !== storedBuffer.length) return false;
  return timingSafeEqual(derived, storedBuffer);
}

function getCookieName(code: string): string {
  return `${COOKIE_PREFIX}${code.toUpperCase().replace(/[^A-Z0-9_-]/g, "")}`;
}

function signToken(code: string, pinHashFingerprint: string): string {
  const payload = `${code.toUpperCase()}:${pinHashFingerprint}`;
  const signature = createHmac("sha256", getSessionSecret())
    .update(payload)
    .digest("hex");
  return `${pinHashFingerprint}.${signature}`;
}

export function getPinFingerprint(pinHash: string): string {
  return createHmac("sha256", getSessionSecret())
    .update(pinHash)
    .digest("hex")
    .slice(0, 24);
}

export async function setOrganizerCookie(
  code: string,
  pinHash: string
): Promise<void> {
  const cookieStore = await cookies();
  const fingerprint = getPinFingerprint(pinHash);
  const token = signToken(code, fingerprint);

  cookieStore.set(getCookieName(code), token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: COOKIE_MAX_AGE_SECONDS,
  });
}

export async function clearOrganizerCookie(code: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(getCookieName(code));
}

export async function isOrganizerAuthenticated(
  code: string,
  pinHash: string
): Promise<boolean> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(getCookieName(code))?.value;
  if (!raw) return false;

  const expectedFingerprint = getPinFingerprint(pinHash);
  const expectedToken = signToken(code, expectedFingerprint);

  const actualBuf = Buffer.from(raw);
  const expectedBuf = Buffer.from(expectedToken);
  if (actualBuf.length !== expectedBuf.length) return false;
  return timingSafeEqual(actualBuf, expectedBuf);
}

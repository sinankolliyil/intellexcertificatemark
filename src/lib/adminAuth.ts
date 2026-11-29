import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const ADMIN_SESSION_COOKIE = "intellex_admin_session";
export const ADMIN_SESSION_DURATION_SECONDS = 8 * 60 * 60;

const MIN_PASSWORD_LENGTH = process.env.NODE_ENV === "production" ? 16 : 6;
const MIN_SESSION_SECRET_BYTES = 32;

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && Buffer.byteLength(secret, "utf8") >= MIN_SESSION_SECRET_BYTES
    ? secret
    : null;
}

export function isAdminAuthConfigured(): boolean {
  const password = process.env.ADMIN_PASSWORD;
  return Boolean(password && password.length >= MIN_PASSWORD_LENGTH && getSessionSecret());
}

export function verifyAdminPassword(password: string): boolean {
  const expectedPassword = process.env.ADMIN_PASSWORD;
  if (!expectedPassword || !isAdminAuthConfigured()) return false;

  const providedHash = createHash("sha256").update(password, "utf8").digest();
  const expectedHash = createHash("sha256").update(expectedPassword, "utf8").digest();
  return timingSafeEqual(providedHash, expectedHash);
}

export function createAdminSessionToken(): string {
  const secret = getSessionSecret();
  if (!secret) throw new Error("Admin session signing is not configured.");

  const payload = Buffer.from(
    JSON.stringify({ expiresAt: Date.now() + ADMIN_SESSION_DURATION_SECONDS * 1000 }),
    "utf8"
  ).toString("base64url");
  const signature = createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function hasValidAdminSession(request: Request): boolean {
  const cookieHeader = request.headers.get("cookie");
  if (!cookieHeader) return false;

  const cookiePrefix = `${ADMIN_SESSION_COOKIE}=`;
  const cookie = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(cookiePrefix));
  if (!cookie) return false;

  const token = cookie.slice(cookiePrefix.length);
  const separator = token.lastIndexOf(".");
  if (separator <= 0) return false;

  const payload = token.slice(0, separator);
  const signature = token.slice(separator + 1);
  const secret = getSessionSecret();
  if (!secret || !signature) return false;

  const expectedSignature = createHmac("sha256", secret).update(payload).digest();
  const providedSignature = Buffer.from(signature, "base64url");
  if (
    providedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(providedSignature, expectedSignature)
  ) {
    return false;
  }

  try {
    const decodedPayload: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );
    if (
      typeof decodedPayload !== "object" ||
      decodedPayload === null ||
      !("expiresAt" in decodedPayload) ||
      typeof decodedPayload.expiresAt !== "number"
    ) {
      return false;
    }

    return decodedPayload.expiresAt > Date.now();
  } catch {
    return false;
  }
}

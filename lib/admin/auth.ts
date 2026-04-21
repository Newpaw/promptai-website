import { createHmac, pbkdf2Sync, randomBytes, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export const adminCookieName = "promptai_admin";

type AdminCredentials = {
  username: string;
  passwordHash: string;
  salt: string;
  iterations: number;
  updatedAt: string;
};

export type AdminSession = {
  username: string;
  expiresAt: number;
};

const sessionTtlMs = 1000 * 60 * 60 * 8;

function hashPassword(password: string, salt: string, iterations = 210_000) {
  return pbkdf2Sync(password, salt, iterations, 64, "sha512").toString("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function getSessionSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.ARTICLE_HMAC_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error("ADMIN_SESSION_SECRET with at least 32 characters is required in production");
  }
  return "dev-only-admin-session-secret-change-before-production";
}

function createCredentials(username: string, password: string): AdminCredentials {
  const salt = randomBytes(24).toString("hex");
  const iterations = 210_000;
  return {
    username,
    salt,
    iterations,
    passwordHash: hashPassword(password, salt, iterations),
    updatedAt: new Date().toISOString()
  };
}

export async function readAdminCredentials() {
  const row = getDb()
    .prepare(
      "SELECT username, password_hash AS passwordHash, salt, iterations, updated_at AS updatedAt FROM admin_credentials WHERE id = 1"
    )
    .get() as AdminCredentials | undefined;
  if (row) return row;

  if (process.env.NODE_ENV === "production" && (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD)) {
    throw new Error("ADMIN_USERNAME and ADMIN_PASSWORD are required before first production start");
  }
  const username = process.env.ADMIN_USERNAME || "admin";
  const password = process.env.ADMIN_PASSWORD || "admin";
  const credentials = createCredentials(username, password);
  getDb()
    .prepare(
      `INSERT INTO admin_credentials (id, username, password_hash, salt, iterations, updated_at)
       VALUES (1, @username, @passwordHash, @salt, @iterations, @updatedAt)`
    )
    .run(credentials);
  return credentials;
}

export async function verifyAdminCredentials(username: string, password: string) {
  const credentials = await readAdminCredentials();
  if (credentials.username !== username) return false;
  const computed = hashPassword(password, credentials.salt, credentials.iterations);
  return safeEqual(computed, credentials.passwordHash);
}

export async function updateAdminCredentials(input: {
  currentPassword: string;
  username: string;
  newPassword: string;
}) {
  const current = await readAdminCredentials();
  const computed = hashPassword(input.currentPassword, current.salt, current.iterations);
  if (!safeEqual(computed, current.passwordHash)) {
    throw new Error("CURRENT_PASSWORD_INVALID");
  }
  const next = createCredentials(input.username, input.newPassword);
  getDb()
    .prepare(
      `INSERT INTO admin_credentials (id, username, password_hash, salt, iterations, updated_at)
       VALUES (1, @username, @passwordHash, @salt, @iterations, @updatedAt)
       ON CONFLICT(id) DO UPDATE SET
        username = excluded.username,
        password_hash = excluded.password_hash,
        salt = excluded.salt,
        iterations = excluded.iterations,
        updated_at = excluded.updated_at`
    )
    .run(next);
  return { username: next.username, updatedAt: next.updatedAt };
}

function sign(payload: string) {
  return createHmac("sha256", getSessionSecret()).update(payload).digest("hex");
}

export function createAdminSessionCookie(username: string) {
  const session: AdminSession = {
    username,
    expiresAt: Date.now() + sessionTtlMs
  };
  const payload = Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  return `${payload}.${sign(payload)}`;
}

export function parseAdminSessionCookie(value?: string): AdminSession | null {
  if (!value) return null;
  const [payload, signature] = value.split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload))) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as AdminSession;
    if (!session.username || session.expiresAt < Date.now()) return null;
    return session;
  } catch {
    return null;
  }
}

export function getAdminSessionFromRequest(req: NextRequest) {
  return parseAdminSessionCookie(req.cookies.get(adminCookieName)?.value);
}

export function requireAdminSession(req: NextRequest) {
  const session = getAdminSessionFromRequest(req);
  if (!session) {
    return { error: NextResponse.json({ error: "Admin login required" }, { status: 401 }) };
  }
  return { session };
}

export function adminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: Math.floor(sessionTtlMs / 1000)
  };
}

export function expiredAdminCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: shouldUseSecureCookie(),
    path: "/",
    maxAge: 0
  };
}

function shouldUseSecureCookie() {
  if (process.env.ADMIN_COOKIE_SECURE === "true") return true;
  if (process.env.ADMIN_COOKIE_SECURE === "false") return false;
  return (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");
}

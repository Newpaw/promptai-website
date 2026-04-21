import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { audit } from "@/lib/api/audit";
import { getAdminSessionFromRequest } from "@/lib/admin/auth";

type ApiKeyConfig = {
  key: string;
  scopes: Set<string>;
  label: string;
};

const rateStore = new Map<string, { count: number; resetAt: number }>();

function getIp(req: NextRequest) {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}

function parseKeys(): ApiKeyConfig[] {
  const raw = process.env.ARTICLE_API_KEYS || "";
  const legacy = process.env.ARTICLE_API_KEY;
  const entries = raw
    .split(";")
    .map((item) => item.trim())
    .filter(Boolean)
    .map((entry, index) => {
      const separator = entry.indexOf(":");
      const key = separator === -1 ? entry : entry.slice(0, separator);
      const scopes =
        separator === -1
          ? "articles:write,articles:publish,articles:delete"
          : entry.slice(separator + 1);
      return {
        key,
        label: `key-${index + 1}`,
        scopes: new Set(scopes.split(",").map((scope) => scope.trim()).filter(Boolean))
      };
    });
  if (legacy) {
    entries.push({
      key: legacy,
      label: "legacy-key",
      scopes: new Set([
        "articles:read",
        "articles:write",
        "articles:publish",
        "articles:delete",
        "media:read",
        "media:write"
      ])
    });
  }
  return entries.filter((entry) => entry.key.length >= 24);
}

function sameSecret(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function requireHttps(req: NextRequest) {
  if (process.env.NODE_ENV !== "production") return true;
  const host = req.headers.get("host") || "";
  if (host.startsWith("localhost") || host.startsWith("127.0.0.1")) return true;
  return req.headers.get("x-forwarded-proto") === "https";
}

function allowedIp(req: NextRequest) {
  const allowList = (process.env.ARTICLE_ALLOWED_IPS || "")
    .split(",")
    .map((ip) => ip.trim())
    .filter(Boolean);
  if (!allowList.length) return true;
  return allowList.includes(getIp(req));
}

function rateLimit(key: string) {
  const windowMs = Number(process.env.ARTICLE_RATE_LIMIT_WINDOW_MS || 60_000);
  const max = Number(process.env.ARTICLE_RATE_LIMIT_MAX || 60);
  const now = Date.now();
  const current = rateStore.get(key);
  if (!current || current.resetAt <= now) {
    rateStore.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: max - 1, resetAt: now + windowMs };
  }
  if (current.count >= max) {
    return { ok: false, remaining: 0, resetAt: current.resetAt };
  }
  current.count += 1;
  return { ok: true, remaining: max - current.count, resetAt: current.resetAt };
}

function verifyHmac(req: NextRequest, body: string) {
  const secret = process.env.ARTICLE_HMAC_SECRET;
  if (!secret) return true;
  const signature = req.headers.get("x-signature") || "";
  const expected = createHmac("sha256", secret).update(body).digest("hex");
  return sameSecret(signature.replace(/^sha256=/, ""), expected);
}

export async function requireArticleAuth(req: NextRequest, scope: string, body = "") {
  const ip = getIp(req);
  const apiKey = req.headers.get("x-api-key") || "";

  if (!requireHttps(req)) {
    await audit({ type: "api.auth.https_required", status: 403, ip, message: req.nextUrl.pathname });
    return { error: NextResponse.json({ error: "HTTPS required" }, { status: 403 }) };
  }

  if (!allowedIp(req)) {
    await audit({ type: "api.auth.ip_denied", status: 403, ip, message: req.nextUrl.pathname });
    return { error: NextResponse.json({ error: "IP address is not allowed" }, { status: 403 }) };
  }

  const adminSession = getAdminSessionFromRequest(req);
  if (adminSession) {
    const headers: Record<string, string> = {
      "X-Admin-Session": "active"
    };
    return {
      actor: `admin:${adminSession.username}`,
      ip,
      headers
    };
  }

  const keys = parseKeys();
  const match = keys.find((entry) => sameSecret(entry.key, apiKey));
  if (!match) {
    await audit({ type: "api.auth.invalid_key", status: 401, ip, message: req.nextUrl.pathname });
    return { error: NextResponse.json({ error: "Invalid API key" }, { status: 401 }) };
  }

  if (!match.scopes.has(scope)) {
    await audit({ type: "api.auth.scope_denied", status: 403, actor: match.label, ip, message: scope });
    return { error: NextResponse.json({ error: "API key scope denied" }, { status: 403 }) };
  }

  const limit = rateLimit(`${match.label}:${ip}`);
  if (!limit.ok) {
    await audit({ type: "api.rate_limited", status: 429, actor: match.label, ip, message: req.nextUrl.pathname });
    return {
      error: NextResponse.json(
        { error: "Too Many Requests" },
        {
          status: 429,
          headers: {
            "Retry-After": String(Math.ceil((limit.resetAt - Date.now()) / 1000))
          }
        }
      )
    };
  }

  if (!verifyHmac(req, body)) {
    await audit({ type: "api.auth.hmac_failed", status: 401, actor: match.label, ip, message: req.nextUrl.pathname });
    return { error: NextResponse.json({ error: "Invalid request signature" }, { status: 401 }) };
  }

  const headers: Record<string, string> = {
    "X-RateLimit-Remaining": String(limit.remaining)
  };
  return {
    actor: match.label,
    ip,
    headers
  };
}

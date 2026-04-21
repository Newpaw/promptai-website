import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { audit } from "@/lib/api/audit";
import { adminCookieName, adminCookieOptions, createAdminSessionCookie, verifyAdminCredentials } from "@/lib/admin/auth";
import { adminLoginSchema } from "@/lib/admin/schema";
import { sanitizePayload } from "@/lib/api/schema";

export const runtime = "nodejs";

function getIp(req: NextRequest) {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  let username = "unknown";
  try {
    const parsedBody = sanitizePayload(await req.json());
    const payload = adminLoginSchema.parse(parsedBody);
    username = payload.username;
    const valid = await verifyAdminCredentials(payload.username, payload.password);
    if (!valid) {
      await audit({ type: "admin.login_failed", status: 401, ip: getIp(req), actor: payload.username });
      return NextResponse.json({ error: "Invalid username or password" }, { status: 401 });
    }

    const response = NextResponse.json({ user: { username: payload.username } });
    response.cookies.set(adminCookieName, createAdminSessionCookie(payload.username), adminCookieOptions());
    await audit({ type: "admin.login", status: 200, ip: getIp(req), actor: payload.username });
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown admin login error";
    if (error instanceof SyntaxError || error instanceof ZodError) {
      await audit({ type: "admin.login_invalid_payload", status: 422, ip: getIp(req), actor: username, message });
      return NextResponse.json({ error: "Invalid login payload" }, { status: 422 });
    }
    if (
      message.includes("ADMIN_USERNAME") ||
      message.includes("ADMIN_PASSWORD") ||
      message.includes("ADMIN_SESSION_SECRET")
    ) {
      await audit({ type: "admin.login_config_error", status: 500, ip: getIp(req), actor: username, message });
      return NextResponse.json({ error: message }, { status: 500 });
    }
    await audit({ type: "admin.login_error", status: 500, ip: getIp(req), actor: username, message });
    return NextResponse.json({ error: "Admin login failed" }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}

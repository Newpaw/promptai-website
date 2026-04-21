import { NextRequest, NextResponse } from "next/server";
import { audit } from "@/lib/api/audit";
import { sanitizePayload } from "@/lib/api/schema";
import { adminCredentialsUpdateSchema } from "@/lib/admin/schema";
import {
  adminCookieName,
  adminCookieOptions,
  createAdminSessionCookie,
  requireAdminSession,
  updateAdminCredentials
} from "@/lib/admin/auth";

export const runtime = "nodejs";

export async function PUT(req: NextRequest) {
  const auth = requireAdminSession(req);
  if ("error" in auth) return auth.error;

  try {
    const payload = adminCredentialsUpdateSchema.parse(sanitizePayload(await req.json()));
    const user = await updateAdminCredentials(payload);
    await audit({ type: "admin.credentials_updated", status: 200, actor: auth.session.username });
    const response = NextResponse.json({ user });
    response.cookies.set(adminCookieName, createAdminSessionCookie(user.username), adminCookieOptions());
    return response;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid credentials update";
    const status = message === "CURRENT_PASSWORD_INVALID" ? 401 : 422;
    await audit({ type: "admin.credentials_update_failed", status, actor: auth.session.username, message });
    return NextResponse.json(
      { error: status === 401 ? "Current password is invalid" : "Invalid credentials payload" },
      { status }
    );
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "PUT" } });
}

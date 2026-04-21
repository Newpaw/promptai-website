import { NextRequest, NextResponse } from "next/server";
import { audit } from "@/lib/api/audit";
import { adminCookieName, expiredAdminCookieOptions, getAdminSessionFromRequest } from "@/lib/admin/auth";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const session = getAdminSessionFromRequest(req);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(adminCookieName, "", expiredAdminCookieOptions());
  await audit({ type: "admin.logout", status: 200, actor: session?.username });
  return response;
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}

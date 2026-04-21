import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { audit } from "@/lib/api/audit";
import { createArticle } from "@/lib/api/articles-service";
import { articlePayloadSchema, sanitizePayload } from "@/lib/api/schema";
import { requireArticleAuth } from "@/lib/api/security";

export const runtime = "nodejs";

function methodNotAllowed() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}

export async function GET() {
  return methodNotAllowed();
}

export async function POST(req: NextRequest) {
  const raw = await req.text();
  const auth = await requireArticleAuth(req, "articles:write", raw);
  if ("error" in auth) return auth.error;

  try {
    const json = sanitizePayload(JSON.parse(raw || "{}"));
    const payload = articlePayloadSchema.parse(json);
    const article = await createArticle(payload);
    revalidatePath("/clanky");
    revalidatePath(`/clanky/${article.slug}`);
    revalidatePath("/sitemap.xml");
    revalidatePath("/feed.xml");
    await audit({ type: "article.created", status: 201, actor: auth.actor, ip: auth.ip, articleId: article.id });
    return NextResponse.json({ article }, { status: 201, headers: auth.headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    const status = message === "SLUG_EXISTS" ? 409 : message.includes("JSON") ? 400 : 422;
    await audit({ type: "article.create_failed", status, actor: auth.actor, ip: auth.ip, message });
    return NextResponse.json({ error: status === 409 ? "Article slug already exists" : "Invalid article payload" }, { status });
  }
}

export async function PUT() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}

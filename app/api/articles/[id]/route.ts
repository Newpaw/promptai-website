import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { audit } from "@/lib/api/audit";
import { archiveArticle, updateArticle } from "@/lib/api/articles-service";
import { articlePatchSchema, formatZodIssues, sanitizePayload } from "@/lib/api/schema";
import { requireArticleAuth } from "@/lib/api/security";
import { getAllArticles, readRuntimeArticles } from "@/lib/articles";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function methodNotAllowed() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "GET, PUT, DELETE" } });
}

function revalidateArticleSurfaces(slug?: string) {
  revalidatePath("/clanky");
  if (slug) revalidatePath(`/clanky/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");
  revalidatePath("/atom.xml");
}

export async function GET(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const auth = await requireArticleAuth(req, "articles:read");
  if ("error" in auth) return auth.error;

  const article = (await getAllArticles()).find((item) => item.id === id);
  if (!article) return NextResponse.json({ error: "Article not found" }, { status: 404 });
  const runtimeIds = new Set((await readRuntimeArticles()).map((item) => item.id));
  return NextResponse.json({ article: { ...article, readonly: !runtimeIds.has(article.id) } }, { headers: auth.headers });
}

export async function PUT(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const raw = await req.text();
  const auth = await requireArticleAuth(req, "articles:write", raw);
  if ("error" in auth) return auth.error;

  try {
    const json = sanitizePayload(JSON.parse(raw || "{}"));
    const payload = articlePatchSchema.parse(json);
    const article = await updateArticle(id, payload);
    revalidateArticleSurfaces(article.slug);
    await audit({ type: "article.updated", status: 200, actor: auth.actor, ip: auth.ip, articleId: article.id });
    return NextResponse.json({ article }, { headers: auth.headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    const status = message === "NOT_FOUND" ? 404 : message === "SLUG_EXISTS" ? 409 : message.includes("JSON") ? 400 : 422;
    await audit({ type: "article.update_failed", status, actor: auth.actor, ip: auth.ip, articleId: id, message });
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid article payload", issues: formatZodIssues(error) },
        { status: 422 }
      );
    }
    const issues = (error as { issues?: { path: string; message: string }[] }).issues;
    return NextResponse.json(
      {
        error: status === 404 ? "Article not found" : "Invalid article payload",
        issues
      },
      { status }
    );
  }
}

export async function DELETE(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const auth = await requireArticleAuth(req, "articles:delete");
  if ("error" in auth) return auth.error;

  try {
    const article = await archiveArticle(id);
    revalidateArticleSurfaces(article.slug);
    await audit({ type: "article.archived", status: 200, actor: auth.actor, ip: auth.ip, articleId: article.id });
    return NextResponse.json({ article }, { headers: auth.headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    const status = message === "NOT_FOUND" ? 404 : 422;
    await audit({ type: "article.archive_failed", status, actor: auth.actor, ip: auth.ip, articleId: id, message });
    return NextResponse.json({ error: status === 404 ? "Article not found" : "Could not archive article" }, { status });
  }
}

export async function POST() {
  return methodNotAllowed();
}

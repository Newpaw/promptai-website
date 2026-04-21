import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { audit } from "@/lib/api/audit";
import { createArticle } from "@/lib/api/articles-service";
import { articlePayloadSchema, formatZodIssues, sanitizePayload } from "@/lib/api/schema";
import { requireArticleAuth } from "@/lib/api/security";
import { getAllArticles, getPublishedArticles, readRuntimeArticles } from "@/lib/articles";

export const runtime = "nodejs";

function methodNotAllowed() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "GET, POST" } });
}

export async function GET(req: NextRequest) {
  const auth = await requireArticleAuth(req, "articles:read");
  if ("error" in auth) return auth.error;

  const includeDrafts = req.nextUrl.searchParams.get("includeDrafts") === "1";
  const status = req.nextUrl.searchParams.get("status");
  const articles = includeDrafts ? await getAllArticles() : await getPublishedArticles();
  const runtimeIds = new Set((await readRuntimeArticles()).map((article) => article.id));
  const filtered = status ? articles.filter((article) => article.status === status) : articles;
  return NextResponse.json(
    {
      articles: filtered.map((article) => ({
        ...article,
        readonly: !runtimeIds.has(article.id)
      }))
    },
    { headers: auth.headers }
  );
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
    revalidatePath("/atom.xml");
    await audit({ type: "article.created", status: 201, actor: auth.actor, ip: auth.ip, articleId: article.id });
    return NextResponse.json({ article }, { status: 201, headers: auth.headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    const status = message === "SLUG_EXISTS" ? 409 : message.includes("JSON") ? 400 : 422;
    await audit({ type: "article.create_failed", status, actor: auth.actor, ip: auth.ip, message });
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid article payload", issues: formatZodIssues(error) },
        { status: 422 }
      );
    }
    const issues = (error as { issues?: { path: string; message: string }[] }).issues;
    return NextResponse.json(
      {
        error: status === 409 ? "Article slug already exists" : "Invalid article payload",
        issues
      },
      { status }
    );
  }
}

export async function PUT() {
  return methodNotAllowed();
}

export async function DELETE() {
  return methodNotAllowed();
}

import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { audit } from "@/lib/api/audit";
import { unpublishArticle } from "@/lib/api/articles-service";
import { requireArticleAuth } from "@/lib/api/security";

export const runtime = "nodejs";

type RouteContext = {
  params: Promise<{ id: string }>;
};

function revalidateArticleSurfaces(slug?: string) {
  revalidatePath("/clanky");
  if (slug) revalidatePath(`/clanky/${slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/feed.xml");
  revalidatePath("/atom.xml");
}

export async function POST(req: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  const raw = await req.text();
  const auth = await requireArticleAuth(req, "articles:publish", raw);
  if ("error" in auth) return auth.error;

  try {
    const article = await unpublishArticle(id);
    revalidateArticleSurfaces(article.slug);
    await audit({ type: "article.unpublished", status: 200, actor: auth.actor, ip: auth.ip, articleId: article.id });
    return NextResponse.json({ article }, { headers: auth.headers });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    const status = message === "NOT_FOUND" ? 404 : 422;
    await audit({ type: "article.unpublish_failed", status, actor: auth.actor, ip: auth.ip, articleId: id, message });
    return NextResponse.json({ error: status === 404 ? "Article not found" : "Could not unpublish article" }, { status });
  }
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405, headers: { Allow: "POST" } });
}

import { randomUUID } from "node:crypto";
import type { Article } from "@/lib/articles";
import { readRuntimeArticles, writeRuntimeArticles } from "@/lib/articles";
import type { ArticlePatchPayload, ArticlePayload } from "@/lib/api/schema";
import { validateArticleCanPublish } from "@/lib/api/schema";

function now() {
  return new Date().toISOString();
}

export async function createArticle(payload: ArticlePayload) {
  const articles = await readRuntimeArticles();
  if (articles.some((article) => article.slug === payload.slug)) {
    throw new Error("SLUG_EXISTS");
  }
  const timestamp = now();
  const article: Article = {
    ...payload,
    id: randomUUID(),
    updatedAt: timestamp,
    publishedAt: payload.status === "published" ? payload.publishedAt || timestamp : payload.publishedAt,
    canonicalUrl: payload.canonicalUrl || `/clanky/${payload.slug}`
  };
  await writeRuntimeArticles([article, ...articles]);
  return article;
}

export async function updateArticle(id: string, payload: ArticlePatchPayload) {
  const articles = await readRuntimeArticles();
  const index = articles.findIndex((article) => article.id === id);
  if (index === -1) throw new Error("NOT_FOUND");
  if (
    payload.slug &&
    articles.some((article) => article.id !== id && article.slug === payload.slug)
  ) {
    throw new Error("SLUG_EXISTS");
  }
  const article: Article = {
    ...articles[index],
    ...payload,
    updatedAt: now(),
    canonicalUrl: payload.canonicalUrl || (payload.slug ? `/clanky/${payload.slug}` : articles[index].canonicalUrl)
  };
  if (article.status === "published") {
    const issues = validateArticleCanPublish(article);
    if (issues.length) {
      const error = new Error("VALIDATION_FAILED");
      Object.assign(error, { issues });
      throw error;
    }
  }
  articles[index] = article;
  await writeRuntimeArticles(articles);
  return article;
}

export async function archiveArticle(id: string) {
  return updateArticle(id, { status: "archived", noindex: true });
}

export async function publishArticle(id: string) {
  const articles = await readRuntimeArticles();
  const index = articles.findIndex((article) => article.id === id);
  if (index === -1) throw new Error("NOT_FOUND");
  const timestamp = now();
  const article: Article = {
    ...articles[index],
    status: "published",
    publishedAt: articles[index].publishedAt || timestamp,
    updatedAt: timestamp,
    noindex: false
  };
  const issues = validateArticleCanPublish(article);
  if (issues.length) {
    const error = new Error("VALIDATION_FAILED");
    Object.assign(error, { issues });
    throw error;
  }
  articles[index] = article;
  await writeRuntimeArticles(articles);
  return article;
}

export async function unpublishArticle(id: string) {
  const articles = await readRuntimeArticles();
  const index = articles.findIndex((article) => article.id === id);
  if (index === -1) throw new Error("NOT_FOUND");
  const article: Article = {
    ...articles[index],
    status: "draft",
    updatedAt: now(),
    noindex: true
  };
  articles[index] = article;
  await writeRuntimeArticles(articles);
  return article;
}

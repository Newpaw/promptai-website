import { seedArticles } from "@/content/articles";
import { getDb } from "@/lib/db";

export type ArticleStatus = "draft" | "published" | "archived";

export type FaqItem = {
  question: string;
  answer: string;
};

export type Article = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  seoTitle: string;
  metaDescription: string;
  coverImage?: string;
  body: string;
  author: string;
  tags: string[];
  category: string;
  status: ArticleStatus;
  featured?: boolean;
  publishedAt?: string;
  updatedAt: string;
  canonicalUrl?: string;
  ogImage?: string;
  faqItems?: FaqItem[];
  noindex?: boolean;
};

export type RuntimeArticleInput = Omit<Article, "id" | "updatedAt"> &
  Partial<Pick<Article, "id" | "updatedAt">>;

type ArticleRow = {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  seo_title: string;
  meta_description: string;
  cover_image: string | null;
  body: string;
  author: string;
  tags_json: string;
  category: string;
  status: ArticleStatus;
  featured: number;
  published_at: string | null;
  updated_at: string;
  canonical_url: string | null;
  og_image: string | null;
  faq_items_json: string | null;
  noindex: number;
};

function rowToArticle(row: ArticleRow): Article {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    excerpt: row.excerpt,
    seoTitle: row.seo_title,
    metaDescription: row.meta_description,
    coverImage: row.cover_image || undefined,
    body: row.body,
    author: row.author,
    tags: JSON.parse(row.tags_json) as string[],
    category: row.category,
    status: row.status,
    featured: Boolean(row.featured),
    publishedAt: row.published_at || undefined,
    updatedAt: row.updated_at,
    canonicalUrl: row.canonical_url || undefined,
    ogImage: row.og_image || undefined,
    faqItems: row.faq_items_json ? (JSON.parse(row.faq_items_json) as FaqItem[]) : undefined,
    noindex: Boolean(row.noindex)
  };
}

function articleToDbParams(article: Article) {
  return {
    id: article.id,
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt,
    seo_title: article.seoTitle,
    meta_description: article.metaDescription,
    cover_image: article.coverImage || null,
    body: article.body,
    author: article.author,
    tags_json: JSON.stringify(article.tags),
    category: article.category,
    status: article.status,
    featured: article.featured ? 1 : 0,
    published_at: article.publishedAt || null,
    updated_at: article.updatedAt,
    canonical_url: article.canonicalUrl || null,
    og_image: article.ogImage || null,
    faq_items_json: article.faqItems ? JSON.stringify(article.faqItems) : null,
    noindex: article.noindex ? 1 : 0
  };
}

export async function readRuntimeArticles(): Promise<Article[]> {
  const rows = getDb()
    .prepare("SELECT * FROM runtime_articles ORDER BY COALESCE(published_at, updated_at) DESC")
    .all() as ArticleRow[];
  return rows.map(rowToArticle);
}

export async function writeRuntimeArticles(articles: Article[]) {
  const database = getDb();
  const replace = database.prepare(`
    INSERT INTO runtime_articles (
      id, title, slug, excerpt, seo_title, meta_description, cover_image, body, author,
      tags_json, category, status, featured, published_at, updated_at, canonical_url,
      og_image, faq_items_json, noindex
    )
    VALUES (
      @id, @title, @slug, @excerpt, @seo_title, @meta_description, @cover_image, @body, @author,
      @tags_json, @category, @status, @featured, @published_at, @updated_at, @canonical_url,
      @og_image, @faq_items_json, @noindex
    )
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      slug = excluded.slug,
      excerpt = excluded.excerpt,
      seo_title = excluded.seo_title,
      meta_description = excluded.meta_description,
      cover_image = excluded.cover_image,
      body = excluded.body,
      author = excluded.author,
      tags_json = excluded.tags_json,
      category = excluded.category,
      status = excluded.status,
      featured = excluded.featured,
      published_at = excluded.published_at,
      updated_at = excluded.updated_at,
      canonical_url = excluded.canonical_url,
      og_image = excluded.og_image,
      faq_items_json = excluded.faq_items_json,
      noindex = excluded.noindex
  `);
  const ids = new Set(articles.map((article) => article.id));
  const transaction = database.transaction(() => {
    for (const article of articles) replace.run(articleToDbParams(article));
    for (const row of database.prepare("SELECT id FROM runtime_articles").all() as { id: string }[]) {
      if (!ids.has(row.id)) {
        database.prepare("DELETE FROM runtime_articles WHERE id = ?").run(row.id);
      }
    }
  });
  transaction();
}

export async function getAllArticles() {
  const runtime = await readRuntimeArticles();
  const byId = new Map<string, Article>();
  for (const article of seedArticles) byId.set(article.id, article);
  for (const article of runtime) byId.set(article.id, article);
  return [...byId.values()].sort((a, b) => {
    const dateA = a.publishedAt || a.updatedAt;
    const dateB = b.publishedAt || b.updatedAt;
    return dateB.localeCompare(dateA);
  });
}

export async function getPublishedArticles() {
  const articles = await getAllArticles();
  return articles.filter((article) => article.status === "published" && !article.noindex);
}

export async function getArticleBySlug(slug: string) {
  const articles = await getAllArticles();
  return articles.find((article) => article.slug === slug && article.status === "published");
}

export async function getArticleById(id: string) {
  const articles = await readRuntimeArticles();
  return articles.find((article) => article.id === id);
}

export async function getFeaturedArticles(limit = 3) {
  const published = await getPublishedArticles();
  const featured = published.filter((article) => article.featured);
  return (featured.length ? featured : published).slice(0, limit);
}

export async function getArticleTags() {
  const articles = await getPublishedArticles();
  return [...new Set(articles.flatMap((article) => article.tags))].sort((a, b) =>
    a.localeCompare(b, "cs")
  );
}

export async function getArticleCategories() {
  const articles = await getPublishedArticles();
  return [...new Set(articles.map((article) => article.category))].sort((a, b) =>
    a.localeCompare(b, "cs")
  );
}

export async function getRelatedArticles(article: Article, limit = 3) {
  const articles = await getPublishedArticles();
  return articles
    .filter((candidate) => candidate.id !== article.id)
    .map((candidate) => ({
      article: candidate,
      score:
        (candidate.category === article.category ? 3 : 0) +
        candidate.tags.filter((tag) => article.tags.includes(tag)).length
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.article);
}

export function articlePath(article: Pick<Article, "slug" | "canonicalUrl">) {
  return article.canonicalUrl || `/clanky/${article.slug}`;
}

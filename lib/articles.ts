import { promises as fs } from "node:fs";
import path from "node:path";
import { seedArticles } from "@/content/articles";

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

const dataDir = path.join(process.cwd(), ".data");
const articleStorePath = path.join(dataDir, "articles.json");

async function ensureDataDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

export async function readRuntimeArticles(): Promise<Article[]> {
  try {
    const raw = await fs.readFile(articleStorePath, "utf8");
    const parsed = JSON.parse(raw) as Article[];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error;
  }
}

export async function writeRuntimeArticles(articles: Article[]) {
  await ensureDataDir();
  await fs.writeFile(articleStorePath, `${JSON.stringify(articles, null, 2)}\n`, "utf8");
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

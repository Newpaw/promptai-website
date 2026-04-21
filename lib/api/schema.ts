import { z, ZodError } from "zod";
import type { Article } from "@/lib/articles";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const faqItemSchema = z.object({
  question: z.string().min(6).max(220),
  answer: z.string().min(12).max(1200)
});

const articleBaseSchema = z.object({
  title: z.string().min(1, "Title is required").max(140),
  slug: z.string().min(3).max(120).regex(slugRegex, "Slug can contain only lowercase letters, numbers and hyphens"),
  excerpt: z.string().max(320),
  seoTitle: z.string().max(160),
  metaDescription: z.string().max(320),
  coverImage: z.string().optional(),
  body: z.string().max(120000),
  author: z.string().min(2).max(80),
  tags: z.array(z.string().min(2).max(40)).max(12),
  category: z.string().min(1).max(80),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().optional(),
  publishedAt: z.string().datetime().optional(),
  canonicalUrl: z.string().optional(),
  ogImage: z.string().optional(),
  faqItems: z.array(faqItemSchema).max(12).optional(),
  noindex: z.boolean().optional()
});

function addPublishIssue(
  ctx: z.RefinementCtx,
  path: string,
  message: string
) {
  ctx.addIssue({
    code: z.ZodIssueCode.custom,
    path: [path],
    message
  });
}

function validatePublishFields(
  value: Pick<Article, "title" | "excerpt" | "seoTitle" | "metaDescription" | "body" | "tags">,
  ctx: z.RefinementCtx
) {
  if (value.title.trim().length < 8) addPublishIssue(ctx, "title", "Published articles need a title with at least 8 characters");
  if (value.excerpt.trim().length < 40) addPublishIssue(ctx, "excerpt", "Published articles need an excerpt with at least 40 characters");
  if (value.seoTitle.trim().length < 8) addPublishIssue(ctx, "seoTitle", "Published articles need an SEO title with at least 8 characters");
  if (value.metaDescription.trim().length < 40) addPublishIssue(ctx, "metaDescription", "Published articles need a meta description with at least 40 characters");
  if (value.body.trim().length < 120) addPublishIssue(ctx, "body", "Published articles need body content with at least 120 characters");
  if (value.tags.length < 1) addPublishIssue(ctx, "tags", "Published articles need at least one tag");
}

export const articlePayloadSchema = articleBaseSchema.superRefine((value, ctx) => {
  if (value.status === "published") validatePublishFields(value, ctx);
});

export const articlePatchSchema = articleBaseSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required"
});

export type ArticlePayload = z.infer<typeof articlePayloadSchema>;
export type ArticlePatchPayload = z.infer<typeof articlePatchSchema>;

export function validateArticleCanPublish(article: Article) {
  const result = articleBaseSchema.safeParse(article);
  const issues = result.success ? [] : formatZodIssues(result.error);
  const publishChecks: { path: string; message: string }[] = [];
  if (article.title.trim().length < 8) publishChecks.push({ path: "title", message: "Published articles need a title with at least 8 characters" });
  if (article.excerpt.trim().length < 40) publishChecks.push({ path: "excerpt", message: "Published articles need an excerpt with at least 40 characters" });
  if (article.seoTitle.trim().length < 8) publishChecks.push({ path: "seoTitle", message: "Published articles need an SEO title with at least 8 characters" });
  if (article.metaDescription.trim().length < 40) publishChecks.push({ path: "metaDescription", message: "Published articles need a meta description with at least 40 characters" });
  if (article.body.trim().length < 120) publishChecks.push({ path: "body", message: "Published articles need body content with at least 120 characters" });
  if (article.tags.length < 1) publishChecks.push({ path: "tags", message: "Published articles need at least one tag" });
  return [...issues, ...publishChecks];
}

export function formatZodIssues(error: ZodError) {
  return error.issues.map((issue) => ({
    path: issue.path.join(".") || "payload",
    message: issue.message
  }));
}

export function sanitizeText(value: string) {
  return value
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/\son[a-z]+\s*=\s*["'][^"']*["']/gi, "")
    .replace(/javascript:/gi, "")
    .trim();
}

export function sanitizePayload<T extends Record<string, unknown>>(payload: T): T {
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(payload)) {
    if (typeof value === "string") {
      next[key] = sanitizeText(value);
    } else if (Array.isArray(value)) {
      next[key] = value.map((item) => {
        if (typeof item === "string") return sanitizeText(item);
        if (item && typeof item === "object") return sanitizePayload(item as Record<string, unknown>);
        return item;
      });
    } else if (value && typeof value === "object") {
      next[key] = sanitizePayload(value as Record<string, unknown>);
    } else {
      next[key] = value;
    }
  }
  return next as T;
}

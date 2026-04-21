import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const faqItemSchema = z.object({
  question: z.string().min(6).max(220),
  answer: z.string().min(12).max(1200)
});

export const articlePayloadSchema = z.object({
  title: z.string().min(8).max(140),
  slug: z.string().min(3).max(120).regex(slugRegex),
  excerpt: z.string().min(40).max(320),
  seoTitle: z.string().min(8).max(160),
  metaDescription: z.string().min(40).max(320),
  coverImage: z.string().optional(),
  body: z.string().min(120).max(120000),
  author: z.string().min(2).max(80),
  tags: z.array(z.string().min(2).max(40)).min(1).max(12),
  category: z.string().min(2).max(80),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  featured: z.boolean().optional(),
  publishedAt: z.string().datetime().optional(),
  canonicalUrl: z.string().optional(),
  ogImage: z.string().optional(),
  faqItems: z.array(faqItemSchema).max(12).optional(),
  noindex: z.boolean().optional()
});

export const articlePatchSchema = articlePayloadSchema.partial().refine((value) => Object.keys(value).length > 0, {
  message: "At least one field is required"
});

export type ArticlePayload = z.infer<typeof articlePayloadSchema>;
export type ArticlePatchPayload = z.infer<typeof articlePatchSchema>;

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

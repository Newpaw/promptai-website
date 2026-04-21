import type { MetadataRoute } from "next";
import { articlePath, getPublishedArticles } from "@/lib/articles";
import { authors } from "@/content/authors";
import { siteConfig } from "@/content/site";

export const revalidate = 60;

const staticRoutes = [
  "",
  "/sluzby",
  "/reseni",
  "/o-nas",
  "/clanky",
  "/kontakt",
  "/ochrana-soukromi",
  "/obchodni-podminky",
  "/cookies"
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");
  const now = new Date();
  const articles = await getPublishedArticles();

  return [
    ...staticRoutes.map((route) => ({
      url: `${base}${route || "/"}`,
      lastModified: now,
      changeFrequency: route === "" || route === "/clanky" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : 0.75
    })),
    ...authors.map((author) => ({
      url: `${base}/autori/${author.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.55
    })),
    ...articles.map((article) => ({
      url: `${base}${articlePath(article)}`,
      lastModified: new Date(article.updatedAt),
      changeFrequency: "monthly" as const,
      priority: article.featured ? 0.8 : 0.7
    }))
  ];
}

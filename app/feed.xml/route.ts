import { NextResponse } from "next/server";
import { articlePath, getPublishedArticles } from "@/lib/articles";
import { siteConfig } from "@/content/site";
import { escapeXml } from "@/lib/url";
import { plainTextFromMarkdown } from "@/lib/markdown";

export const revalidate = 60;

export async function GET() {
  const base = siteConfig.url.replace(/\/$/, "");
  const articles = await getPublishedArticles();
  const latest = articles[0]?.updatedAt || new Date().toISOString();

  const items = articles
    .map((article) => {
      const url = `${base}${articlePath(article)}`;
      return `<item>
  <title>${escapeXml(article.title)}</title>
  <link>${escapeXml(url)}</link>
  <guid isPermaLink="true">${escapeXml(url)}</guid>
  <description>${escapeXml(article.excerpt || plainTextFromMarkdown(article.body))}</description>
  <pubDate>${new Date(article.publishedAt || article.updatedAt).toUTCString()}</pubDate>
  <category>${escapeXml(article.category)}</category>
</item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0">
<channel>
  <title>${escapeXml(siteConfig.name)} Insights</title>
  <link>${escapeXml(`${base}/clanky`)}</link>
  <description>${escapeXml("Prakticke clanky o AI strategii, implementaci a governance.")}</description>
  <language>cs-CZ</language>
  <lastBuildDate>${new Date(latest).toUTCString()}</lastBuildDate>
  ${items}
</channel>
</rss>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "s-maxage=60, stale-while-revalidate=300"
    }
  });
}

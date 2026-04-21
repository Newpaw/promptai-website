import { NextResponse } from "next/server";
import { articlePath, getPublishedArticles } from "@/lib/articles";
import { siteConfig } from "@/content/site";
import { escapeXml } from "@/lib/url";

export const revalidate = 60;

export async function GET() {
  const base = siteConfig.url.replace(/\/$/, "");
  const articles = await getPublishedArticles();
  const latest = articles[0]?.updatedAt || new Date().toISOString();

  const entries = articles
    .map((article) => {
      const url = `${base}${articlePath(article)}`;
      return `<entry>
  <title>${escapeXml(article.title)}</title>
  <link href="${escapeXml(url)}" />
  <id>${escapeXml(url)}</id>
  <updated>${new Date(article.updatedAt).toISOString()}</updated>
  <published>${new Date(article.publishedAt || article.updatedAt).toISOString()}</published>
  <summary>${escapeXml(article.excerpt)}</summary>
</entry>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8" ?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <title>${escapeXml(siteConfig.name)} Insights</title>
  <link href="${escapeXml(`${base}/clanky`)}" />
  <link rel="self" href="${escapeXml(`${base}/atom.xml`)}" />
  <id>${escapeXml(`${base}/`)}</id>
  <updated>${new Date(latest).toISOString()}</updated>
  ${entries}
</feed>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/atom+xml; charset=utf-8",
      "Cache-Control": "s-maxage=60, stale-while-revalidate=300"
    }
  });
}

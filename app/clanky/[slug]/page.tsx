import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Container, Section } from "@/components/ui";
import { getAuthorBySlug } from "@/content/authors";
import { articlePath, getArticleBySlug, getPublishedArticles, getRelatedArticles } from "@/lib/articles";
import { renderMarkdownToHtml } from "@/lib/markdown";
import { isVideoUrl } from "@/lib/media-utils";
import { absoluteUrl, formatDate } from "@/lib/url";
import { articleSchema, breadcrumbSchema, faqSchema } from "@/lib/structured-data";

export const revalidate = 60;
export const dynamicParams = true;

export async function generateStaticParams() {
  const articles = await getPublishedArticles();
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return {};
  return {
    title: article.seoTitle,
    description: article.metaDescription,
    alternates: {
      canonical: articlePath(article)
    },
    robots: {
      index: !article.noindex,
      follow: !article.noindex
    },
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt,
      url: absoluteUrl(articlePath(article)),
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      images: article.ogImage
        ? [{ url: article.ogImage, width: 1536, height: 864, alt: `Vizual k clanku ${article.title}` }]
        : undefined
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
      images: article.ogImage ? [article.ogImage] : undefined
    }
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) notFound();

  const [related, author] = await Promise.all([getRelatedArticles(article), getAuthorBySlug(article.author)]);
  const html = renderMarkdownToHtml(article.body);
  const jsonLd = [
    breadcrumbSchema([
      { name: "Home", href: "/" },
      { name: "Clanky", href: "/clanky" },
      { name: article.title, href: articlePath(article) }
    ]),
    articleSchema(article),
    ...(article.faqItems?.length ? [faqSchema(article.faqItems)] : [])
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="border-b border-white/10 bg-graphite-950">
        <Container className="py-12 sm:py-16 lg:py-20">
          <Breadcrumbs
            items={[
              { href: "/", label: "Home" },
              { href: "/clanky", label: "Clanky" },
              { href: articlePath(article), label: article.title }
            ]}
          />
          <div className="max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-signal-cyan">
              {article.category}
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-white sm:text-6xl">
              {article.title}
            </h1>
            <p className="mt-6 text-xl leading-8 text-white/70">{article.excerpt}</p>
            <div className="mt-8 flex flex-wrap gap-3 text-sm text-white/58">
              {author ? <Link href={`/autori/${author.slug}`} className="text-signal-cyan hover:text-white">{author.name}</Link> : null}
              <span>Publikovano <time dateTime={article.publishedAt || article.updatedAt}>{formatDate(article.publishedAt || article.updatedAt)}</time></span>
              <span>Aktualizovano <time dateTime={article.updatedAt}>{formatDate(article.updatedAt)}</time></span>
            </div>
          </div>
          {article.coverImage ? (
            <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-lg border border-white/10">
              {isVideoUrl(article.coverImage) ? (
                <video
                  src={article.coverImage}
                  className="h-full w-full bg-black object-contain"
                  controls
                  preload="metadata"
                />
              ) : (
                <Image
                  src={article.coverImage}
                  alt={`Vizual k clanku ${article.title}`}
                  fill
                  sizes="(min-width: 1024px) 1024px, 100vw"
                  priority
                  className="object-cover"
                />
              )}
            </div>
          ) : null}
        </Container>
      </article>
      <Section>
        <div className="mx-auto max-w-3xl">
          <div className="prose prose-lg prose-invert prose-promptai" dangerouslySetInnerHTML={{ __html: html }} />
          {article.faqItems?.length ? (
            <section className="mt-12 rounded-lg border border-white/10 bg-white/[0.045] p-6">
              <h2 className="font-display text-2xl font-semibold text-white">FAQ k tematu</h2>
              <div className="mt-5 grid gap-4">
                {article.faqItems.map((item) => (
                  <div key={item.question}>
                    <h3 className="font-semibold text-white">{item.question}</h3>
                    <p className="mt-2 leading-7 text-white/68">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}
          <div className="mt-12 rounded-lg border border-signal-cyan/25 bg-signal-cyan/10 p-6">
            <h2 className="font-display text-2xl font-semibold text-white">Chcete aplikovat tema ve firme?</h2>
            <p className="mt-3 leading-7 text-white/70">
              PromptAI pomaha prevest podobne principy do konkretniho procesu, pilotu a provozniho reseni.
            </p>
            <Link href="/kontakt" className="mt-5 inline-block text-sm font-semibold text-signal-cyan hover:text-white">
              Domluvit konzultaci
            </Link>
          </div>
        </div>
      </Section>
      {related.length ? (
        <Section className="bg-graphite-900/55">
          <h2 className="font-display text-3xl font-semibold text-white">Souvisejici clanky</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </Section>
      ) : null}
    </>
  );
}

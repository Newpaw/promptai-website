import type { Metadata } from "next";
import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Container, Section } from "@/components/ui";
import { getArticleCategories, getArticleTags, getPublishedArticles } from "@/lib/articles";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Clanky a insights | AI strategie, implementace a governance",
  description:
    "Prakticke clanky PromptAI o AI strategii, firemnich asistentech, automatizaci znalostnich procesu a AI governance.",
  alternates: {
    canonical: "/clanky",
    types: {
      "application/rss+xml": "/feed.xml",
      "application/atom+xml": "/atom.xml"
    }
  }
};

export default async function ArticlesPage({
  searchParams
}: {
  searchParams: Promise<{ tag?: string; category?: string }>;
}) {
  const [{ tag, category }, articles, tags, categories] = await Promise.all([
    searchParams,
    getPublishedArticles(),
    getArticleTags(),
    getArticleCategories()
  ]);
  const selectedTag = tag ? decodeURIComponent(tag) : undefined;
  const selectedCategory = category ? decodeURIComponent(category) : undefined;
  const filtered = articles.filter((article) => {
    if (selectedTag && !article.tags.includes(selectedTag)) return false;
    if (selectedCategory && article.category !== selectedCategory) return false;
    return true;
  });

  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "Clanky", href: "/clanky" }])} />
      <PageHero
        eyebrow="Articles / Insights"
        title="Prakticke poznatky o AI, ktere se daji pouzit v provozu."
        description="Clanky PromptAI odpovidaji na realne otazky firem: kde AI pomuze, kde je riziko, jak merit kvalitu a jak reseni zavest bez chaosu."
        primaryCta={{ href: "/feed.xml", label: "RSS feed" }}
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/clanky", label: "Clanky" }]} />
        <div className="mb-8 grid gap-5 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">Filtry</h2>
            <p className="mt-2 text-sm leading-6 text-white/58">
              Filtry jsou normalni odkazy, aby je crawler i uzivatel precetl bez klientského skriptu.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link href="/clanky" className="rounded-full border border-white/12 px-3 py-2 text-sm text-white/70 hover:border-signal-cyan/50">
              Vse
            </Link>
            {categories.map((item) => (
              <Link key={item} href={`/clanky?category=${encodeURIComponent(item)}`} className="rounded-full border border-white/12 px-3 py-2 text-sm text-white/70 hover:border-signal-cyan/50">
                {item}
              </Link>
            ))}
            {tags.map((item) => (
              <Link key={item} href={`/clanky?tag=${encodeURIComponent(item)}`} className="rounded-full border border-white/12 px-3 py-2 text-sm text-white/70 hover:border-signal-cyan/50">
                #{item}
              </Link>
            ))}
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((article, index) => (
            <ArticleCard key={article.id} article={article} priority={index === 0} />
          ))}
        </div>
      </Section>
      <Container className="pb-16">
        {filtered.length === 0 ? (
          <p className="rounded-lg border border-white/10 bg-white/[0.045] p-5 text-white/70">
            Pro zvoleny filtr zatim nemame publikovany clanek.
          </p>
        ) : null}
      </Container>
    </>
  );
}

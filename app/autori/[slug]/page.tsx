import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleCard } from "@/components/article-card";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Container, Section } from "@/components/ui";
import { authors, getAuthorBySlug } from "@/content/authors";
import { getPublishedArticles } from "@/lib/articles";
import { absoluteUrl } from "@/lib/url";
import { breadcrumbSchema, profilePageSchema } from "@/lib/structured-data";

export function generateStaticParams() {
  return authors.map((author) => ({ slug: author.slug }));
}

export async function generateMetadata({
  params
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) return {};
  return {
    title: `${author.name} | Autor PromptAI`,
    description: author.bio,
    alternates: {
      canonical: `/autori/${author.slug}`
    },
    openGraph: {
      type: "profile",
      title: `${author.name} | PromptAI`,
      description: author.bio,
      url: absoluteUrl(`/autori/${author.slug}`)
    }
  };
}

export default async function AuthorPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const author = getAuthorBySlug(slug);
  if (!author) notFound();
  const articles = (await getPublishedArticles()).filter((article) => article.author === author.slug);

  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", href: "/" },
            { name: "Autori", href: "/o-nas" },
            { name: author.name, href: `/autori/${author.slug}` }
          ]),
          profilePageSchema(author)
        ]}
      />
      <section className="border-b border-white/10 bg-graphite-950 py-16 sm:py-20">
        <Container>
          <Breadcrumbs
            items={[
              { href: "/", label: "Home" },
              { href: "/o-nas", label: "O nas" },
              { href: `/autori/${author.slug}`, label: author.name }
            ]}
          />
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-signal-cyan">Author profile</p>
          <h1 className="mt-4 font-display text-4xl font-semibold text-white sm:text-6xl">{author.name}</h1>
          <p className="mt-3 text-lg font-semibold text-white/70">{author.role}</p>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-white/70">{author.bio}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {author.expertise.map((item) => (
              <span key={item} className="rounded-full border border-white/12 px-3 py-2 text-sm text-white/70">
                {item}
              </span>
            ))}
          </div>
        </Container>
      </section>
      <Section>
        <div className="mb-8 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl font-semibold text-white">Clanky autora</h2>
          <Link href="/clanky" className="text-sm font-semibold text-signal-cyan hover:text-white">
            Vsechny clanky
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </Section>
    </>
  );
}

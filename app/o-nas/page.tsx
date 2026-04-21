import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Card, Section } from "@/components/ui";
import { authors } from "@/content/authors";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "O PromptAI | AI studio pro prakticke firemni systemy",
  description:
    "PromptAI s.r.o. je AI studio a consultancy zamerena na strategii, implementaci, governance a adopci AI ve firmach.",
  alternates: { canonical: "/o-nas" }
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "O nas", href: "/o-nas" }])} />
      <PageHero
        eyebrow="About PromptAI"
        title="Stavime AI reseni, ktera maji vlastnika, metriku a provozni odpovednost."
        description="PromptAI propojuje konzultacni praci, produktovy design, technickou implementaci a AI governance. Nase prace zacina porozumenim procesu a konci predanim reseni, ktere se da merit a zlepsovat."
        primaryCta={{ href: "/kontakt", label: "Domluvit schuzku" }}
        secondaryCta={{ href: "/clanky", label: "Cist nase clanky" }}
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/o-nas", label: "O nas" }]} />
        <div className="grid gap-4 md:grid-cols-3">
          {[
            ["Clarity", "Slozite veci popisujeme tak, aby podle nich slo rozhodovat."],
            ["Execution", "Resime detail implementace, evaluace, integrace a provozu."],
            ["Trust", "AI bez pravidel je riziko. Governance bereme jako soucast produktu."]
          ].map(([title, description]) => (
            <Card key={title}>
              <h2 className="font-display text-2xl font-semibold text-white">{title}</h2>
              <p className="mt-4 leading-7 text-white/68">{description}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section className="bg-graphite-900/55">
        <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">Autori a experti</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {authors.map((author) => (
            <Card key={author.slug}>
              <h3 className="font-display text-2xl font-semibold text-white">{author.name}</h3>
              <p className="mt-2 text-sm font-semibold text-signal-cyan">{author.role}</p>
              <p className="mt-4 leading-7 text-white/68">{author.bio}</p>
              <Link href={`/autori/${author.slug}`} className="mt-5 inline-block text-sm font-semibold text-signal-cyan hover:text-white">
                Profil autora
              </Link>
            </Card>
          ))}
        </div>
      </Section>
    </>
  );
}

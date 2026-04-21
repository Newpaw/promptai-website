import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleCard } from "@/components/article-card";
import { JsonLd } from "@/components/json-ld";
import { ButtonLink, Card, Container, Eyebrow, Section, Stat } from "@/components/ui";
import { homeFaq, services, trustDrivers, useCases } from "@/content/site";
import { getFeaturedArticles } from "@/lib/articles";
import { faqSchema, organizationSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "PromptAI s.r.o. | AI strategie, asistenti a automatizace pro firmy",
  description:
    "PromptAI navrhuje a zavadi prakticke AI systemy pro firmy: strategie, AI asistenty, automatizace znalostnich procesu, governance a skoleni.",
  alternates: {
    canonical: "/"
  }
};

export default async function HomePage() {
  const featuredArticles = await getFeaturedArticles(3);

  return (
    <>
      <JsonLd data={[organizationSchema(), faqSchema(homeFaq)]} />
      <section className="relative overflow-hidden border-b border-white/10 bg-graphite-950">
        <div className="absolute inset-0 mesh-line opacity-35" aria-hidden="true" />
        <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_30%_10%,rgba(82,224,217,0.22),transparent_44%)]" aria-hidden="true" />
        <Container className="relative grid min-h-[calc(100svh-4rem)] items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.02fr_0.98fr] lg:py-16">
          <div className="max-w-3xl">
            <Eyebrow>AI studio pro meritelny dopad</Eyebrow>
            <h1 className="text-balance font-display text-5xl font-semibold leading-[0.98] text-white sm:text-6xl lg:text-7xl">
              PromptAI navrhuje a zavadi prakticke AI systemy pro firmy.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-white/72">
              Pomahame firmam najit spravne AI use cases, postavit asistenty nad internimi znalostmi,
              automatizovat znalostni praci a zavest governance, ktera se da provozovat.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <ButtonLink href="/kontakt">Domluvit uvodni konzultaci</ButtonLink>
              <ButtonLink href="/sluzby" variant="secondary">
                Projit sluzby
              </ButtonLink>
            </div>
            <div className="mt-10 grid grid-cols-2 gap-5 sm:grid-cols-3">
              <Stat value="AI" label="strategie, asistenti, workflow" />
              <Stat value="HTML" label="obsah dostupny crawlerum" />
              <Stat value="CZ" label="obsah pro ceske firmy" />
            </div>
          </div>
          <div className="relative min-h-[320px] lg:min-h-[560px]">
            <div className="absolute inset-0 rounded-lg border border-white/10 bg-white/[0.035] shadow-glow" />
            <Image
              src="/images/promptai-hero.png"
              alt="Abstraktni vizual propojenych AI systemu, dokumentu a workflow"
              fill
              sizes="(min-width: 1024px) 48vw, 100vw"
              priority
              className="rounded-lg object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 rounded-lg border border-white/12 bg-graphite-950/72 p-4 backdrop-blur-md">
              <p className="text-sm font-semibold text-white">Od auditu k produkcnimu AI reseni</p>
              <p className="mt-1 text-sm leading-6 text-white/64">
                Roadmapa, prototyp, evaluace, integrace a provozni pravidla v jednom toku prace.
              </p>
            </div>
          </div>
        </Container>
      </section>

      <Section>
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <Eyebrow>What PromptAI does</Eyebrow>
            <h2 className="font-display text-3xl font-semibold leading-tight text-white sm:text-5xl">
              Prekladame AI hype do systemu, ktere zapadnou do prace tymu.
            </h2>
          </div>
          <p className="text-lg leading-8 text-white/70">
            PromptAI s.r.o. pomaha firmam s praktickym zavadenim AI od strategickeho vyberu use
            cases po navrh, implementaci, testovani a governance. Zamerujeme se na situace, kde AI
            zrychluje praci s informacemi, dokumenty, rozhodnutimi a opakovanou expertní agendou.
          </p>
        </div>
      </Section>

      <Section className="bg-graphite-900/55" id="sluzby">
        <div className="mb-10 max-w-3xl">
          <Eyebrow>Capability grid</Eyebrow>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
            Sluzby navrzene pro cestu od napadu k provozu.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service, index) => (
            <Card key={service.title} className={index === 0 ? "lg:col-span-2" : undefined}>
              <p className="text-sm font-semibold text-signal-cyan">0{index + 1}</p>
              <h3 className="mt-5 font-display text-2xl font-semibold text-white">{service.title}</h3>
              <p className="mt-4 leading-7 text-white/68">{service.description}</p>
              <p className="mt-5 border-t border-white/10 pt-4 text-sm text-white/58">{service.outcome}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section>
        <div className="mb-10 max-w-3xl">
          <Eyebrow>Why PromptAI</Eyebrow>
          <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
            Duvody duvery musi byt videt v navrhu, ne jen v claimu.
          </h2>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {trustDrivers.map((driver) => (
            <Card key={driver.title}>
              <h3 className="font-display text-2xl font-semibold text-white">{driver.title}</h3>
              <p className="mt-4 leading-7 text-white/68">{driver.description}</p>
            </Card>
          ))}
        </div>
      </Section>

      <Section className="bg-graphite-900/55">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Use cases</Eyebrow>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
              Typicke vysledky, ktere davaji byznysovy smysl.
            </h2>
          </div>
          <div className="grid gap-4">
            {useCases.map((useCase) => (
              <Card key={useCase.title}>
                <h3 className="font-display text-xl font-semibold text-white">{useCase.title}</h3>
                <p className="mt-3 leading-7 text-white/68">{useCase.description}</p>
                <p className="mt-4 text-sm font-semibold text-signal-amber">{useCase.metric}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <Eyebrow>Insights</Eyebrow>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
              Posledni clanky
            </h2>
          </div>
          <Link href="/clanky" className="text-sm font-semibold text-signal-cyan hover:text-white">
            Vsechny clanky
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {featuredArticles.map((article, index) => (
            <ArticleCard key={article.id} article={article} priority={index === 0} />
          ))}
        </div>
      </Section>

      <Section className="bg-graphite-900/55">
        <div className="grid gap-10 lg:grid-cols-[0.82fr_1.18fr]">
          <div>
            <Eyebrow>FAQ</Eyebrow>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
              Otazky, ktere padaji pred prvnim pilotem.
            </h2>
          </div>
          <div className="grid gap-3">
            {homeFaq.map((item) => (
              <details key={item.question} className="rounded-lg border border-white/10 bg-white/[0.045] p-5">
                <summary className="cursor-pointer text-base font-semibold text-white">{item.question}</summary>
                <p className="mt-4 leading-7 text-white/68">{item.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </Section>

      <Section>
        <div className="rounded-lg border border-signal-cyan/25 bg-[linear-gradient(135deg,rgba(82,224,217,0.14),rgba(255,184,107,0.08)),#0a0d10] p-6 shadow-glow sm:p-10 lg:p-14">
          <div className="max-w-3xl">
            <Eyebrow>Final CTA</Eyebrow>
            <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
              Mate proces, ktery by AI mela zrychlit nebo zpresnit?
            </h2>
            <p className="mt-5 text-lg leading-8 text-white/72">
              Behem uvodni konzultace pojmenujeme vhodne use cases, data, rizika a prvni rozumny
              krok. Bez zavazku k velke transformaci.
            </p>
            <div className="mt-8">
              <ButtonLink href="/kontakt">Domluvit konzultaci</ButtonLink>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}

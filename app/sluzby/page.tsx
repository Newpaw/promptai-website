import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Card, Container, Section } from "@/components/ui";
import { services } from "@/content/site";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Sluzby | AI strategie, asistenti, automatizace a governance",
  description:
    "Sluzby PromptAI: AI strategie, firemni AI asistenti, automatizace znalostnich procesu, governance, prototypy, implementace a skoleni.",
  alternates: { canonical: "/sluzby" }
};

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "Sluzby", href: "/sluzby" }])} />
      <PageHero
        eyebrow="Services / What we do"
        title="AI sluzby pro firmy, ktere potrebuji dopad, ne demonstraci technologie."
        description="Pomahame pojmenovat spravne use cases, postavit reseni nad internimi znalostmi, zavest kontrolu kvality a pripravit tymy na bezpecne pouzivani AI."
        primaryCta={{ href: "/kontakt", label: "Domluvit konzultaci" }}
        secondaryCta={{ href: "/reseni", label: "Vidět use cases" }}
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/sluzby", label: "Sluzby" }]} />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => (
            <Card key={service.title}>
              <h2 className="font-display text-2xl font-semibold text-white">{service.title}</h2>
              <p className="mt-4 leading-7 text-white/68">{service.description}</p>
              <p className="mt-5 border-t border-white/10 pt-4 text-sm font-semibold text-signal-cyan">
                {service.outcome}
              </p>
            </Card>
          ))}
        </div>
      </Section>
      <Section className="bg-graphite-900/55">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
            Jak spoluprace typicky probiha
          </h2>
          <div className="grid gap-4">
            {[
              ["01", "Diagnostika", "Pojmenujeme proces, cil, dostupna data, rizika a realnou metriku uspechu."],
              ["02", "Navrh", "Vybereme architekturu, kontrolni body, evaluace a provozni zodpovednosti."],
              ["03", "Pilot", "Postavime overitelny prototyp, zmerime kvalitu a rozhodneme o dalsim rozsahu."],
              ["04", "Provoz", "Doresime integrace, monitoring, auditovatelnost, skoleni a pravidelne zlepsovani."]
            ].map(([number, title, description]) => (
              <Card key={number}>
                <p className="text-sm font-semibold text-signal-amber">{number}</p>
                <h3 className="mt-3 font-display text-xl font-semibold text-white">{title}</h3>
                <p className="mt-3 leading-7 text-white/68">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </Section>
      <Container className="py-16">
        <Link href="/kontakt" className="text-lg font-semibold text-signal-cyan hover:text-white">
          Chci probrat konkretni AI use case
        </Link>
      </Container>
    </>
  );
}

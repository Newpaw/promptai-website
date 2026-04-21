import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Card, Section } from "@/components/ui";
import { useCases } from "@/content/site";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Reseni a use cases | Prakticke scenare AI ve firme",
  description:
    "Use cases PromptAI pro obchod, podporu, management, praci s dokumenty a rizene zavadeni AI ve firmach.",
  alternates: { canonical: "/reseni" }
};

export default function SolutionsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "Reseni", href: "/reseni" }])} />
      <PageHero
        eyebrow="Use cases / Solutions"
        title="AI dava smysl tam, kde zrychli rozhodovani, kvalitu nebo rutinni znalostni praci."
        description="Neslibujeme univerzalni zkratku. Navrhujeme konkretni scenare s jasnym vlastnikem, vstupy, metrikou a hranicemi odpovednosti."
        primaryCta={{ href: "/kontakt", label: "Najit prvni use case" }}
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/reseni", label: "Reseni" }]} />
        <div className="grid gap-4 md:grid-cols-2">
          {useCases.map((item) => (
            <Card key={item.title}>
              <h2 className="font-display text-2xl font-semibold text-white">{item.title}</h2>
              <p className="mt-4 leading-7 text-white/68">{item.description}</p>
              <p className="mt-5 text-sm font-semibold text-signal-amber">{item.metric}</p>
            </Card>
          ))}
        </div>
      </Section>
      <Section className="bg-graphite-900/55">
        <div className="max-w-3xl">
          <h2 className="font-display text-3xl font-semibold text-white sm:text-5xl">
            Case studies a reference
          </h2>
          <p className="mt-5 text-lg leading-8 text-white/70">
            Verejne case studies budou doplneny po schvaleni klienty. Do te doby pracujeme s
            anonymizovanymi scenari, ktere ukazuji typicke vysledky bez poruseni duvernosti.
          </p>
        </div>
      </Section>
    </>
  );
}

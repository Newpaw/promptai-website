import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Obchodni podminky",
  description: "Zakladni pravni informace a podminky poskytovani sluzeb PromptAI s.r.o.",
  alternates: { canonical: "/obchodni-podminky" }
};

export default function TermsPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "Obchodni podminky", href: "/obchodni-podminky" }])} />
      <PageHero
        eyebrow="Terms"
        title="Obchodni podminky"
        description="Zakladni ramec spoluprace s PromptAI s.r.o. Konkretni smluvni podminky se vzdy ridi uzavrenou nabidkou nebo smlouvou."
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/obchodni-podminky", label: "Obchodni podminky" }]} />
        <div className="prose prose-lg prose-invert prose-promptai max-w-3xl">
          <h2>Predmet sluzeb</h2>
          <p>PromptAI s.r.o. poskytuje konzultacni, navrhove, implementacni a skolici sluzby v oblasti umele inteligence a automatizace znalostni prace.</p>
          <h2>Objednavka a smlouva</h2>
          <p>Rozsah, cena, termin a odpovednosti se sjednavaji individualne v nabidce, objednavce nebo smlouve.</p>
          <h2>Odpovednost</h2>
          <p>AI vystupy maji byt v citlivych oblastech kontrolovany clovekem. Konkretni rozdeleni odpovednosti je soucasti smluvni dokumentace.</p>
          <h2>Duvernost</h2>
          <p>S informacemi klienta nakladame jako s duvernymi. Detailni pravidla duvernosti a prace s daty se upravuji smluvne.</p>
          <h2>Pravni revize</h2>
          <p>Tato stranka je implementacni sablona pro web a pred produkcnim spustenim ma byt nahrazena nebo potvrzena pravnikem.</p>
        </div>
      </Section>
    </>
  );
}

import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Informace o pouzivani cookies na webu PromptAI s.r.o.",
  alternates: { canonical: "/cookies" }
};

export default function CookiesPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "Cookies", href: "/cookies" }])} />
      <PageHero
        eyebrow="Cookies"
        title="Informace o cookies"
        description="Web je navrzen tak, aby fungoval bez zbytecneho sledovani. Pokud budou pridany analyticke nebo marketingove nastroje, musi byt popsany a pravne osetreny."
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/cookies", label: "Cookies" }]} />
        <div className="prose prose-lg prose-invert prose-promptai max-w-3xl">
          <h2>Nezbytne cookies</h2>
          <p>Nezbytne cookies mohou byt pouzity pro bezpecnost, fungovani webu a technicke ulozeni nastaveni.</p>
          <h2>Analytika</h2>
          <p>V zakladni implementaci neni pridana zadna klientská analytika. Pokud bude nasazena, musi byt doplnen popis zpracovani a souhlasovy mechanismus podle potreby.</p>
          <h2>Marketingove cookies</h2>
          <p>Marketingove cookies nejsou v zakladni implementaci pouzity.</p>
        </div>
      </Section>
    </>
  );
}

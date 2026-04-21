import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Section } from "@/components/ui";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Ochrana soukromi",
  description: "Informace o zpracovani osobnich udaju na webu PromptAI s.r.o.",
  alternates: { canonical: "/ochrana-soukromi" }
};

export default function PrivacyPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "Ochrana soukromi", href: "/ochrana-soukromi" }])} />
      <PageHero
        eyebrow="Privacy"
        title="Ochrana soukromi"
        description="Strucne informace o tom, jake udaje muze PromptAI s.r.o. zpracovavat pri pouzivani webu a pri obchodni komunikaci."
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/ochrana-soukromi", label: "Ochrana soukromi" }]} />
        <div className="prose prose-lg prose-invert prose-promptai max-w-3xl">
          <h2>Spravce udaju</h2>
          <p>Spravcem osobnich udaju je PromptAI s.r.o. Kontakt pro dotazy k osobnim udajum: hello@promptai.cz.</p>
          <h2>Jake udaje zpracovavame</h2>
          <p>Zpracovavame udaje, ktere nam sami poskytnete pri kontaktovani firmy, zejmena jmeno, e-mail, firmu, obsah zpravy a navazujici obchodni komunikaci.</p>
          <h2>Ucel zpracovani</h2>
          <p>Udaje pouzivame pro odpoved na poptavku, pripravu obchodni spoluprace, plneni smlouvy a splneni pravnich povinnosti.</p>
          <h2>Doba uchovani</h2>
          <p>Udaje uchovavame po dobu nezbytnou pro komunikaci a smluvni vztah, pripadne po dobu vyzadovanou pravnimi predpisy.</p>
          <h2>Vase prava</h2>
          <p>Mate pravo pozadovat pristup, opravu, vymaz, omezeni zpracovani a dalsi prava podle GDPR. Tato stranka je zakladni informacni sablona a pred produkcnim spustenim ma projit pravni revizi.</p>
        </div>
      </Section>
    </>
  );
}

import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Card, Section } from "@/components/ui";
import { siteConfig } from "@/content/site";
import { breadcrumbSchema } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: "Kontakt | Domluvit AI konzultaci",
  description:
    "Kontaktujte PromptAI a domluvte uvodni konzultaci k AI strategii, asistencnim systemum, automatizaci nebo governance.",
  alternates: { canonical: "/kontakt" }
};

export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema([{ name: "Home", href: "/" }, { name: "Kontakt", href: "/kontakt" }])} />
      <PageHero
        eyebrow="Contact / Book a call"
        title="Proberme, kde ma AI ve vasi firme realny prinos."
        description="Napiste, jaky proces chcete zrychlit, zpresnit nebo lepe kontrolovat. Odpovime s navrhem prvniho rozumneho kroku."
      />
      <Section>
        <Breadcrumbs items={[{ href: "/", label: "Home" }, { href: "/kontakt", label: "Kontakt" }]} />
        <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <Card>
            <h2 className="font-display text-2xl font-semibold text-white">Prime spojeni</h2>
            <p className="mt-4 leading-7 text-white/68">
              E-mail je nejspolehlivejsi cesta pro prvni kontakt. Strucne popiste firmu, proces,
              dostupna data a cil, ktery chcete zlepsit.
            </p>
            <a href={`mailto:${siteConfig.email}`} className="mt-6 inline-block text-lg font-semibold text-signal-cyan hover:text-white">
              {siteConfig.email}
            </a>
          </Card>
          <Card>
            <form className="grid gap-5" action={`mailto:${siteConfig.email}`} method="post" encType="text/plain">
              <div>
                <label htmlFor="name" className="text-sm font-semibold text-white">
                  Jmeno
                </label>
                <input id="name" name="name" required className="mt-2 min-h-11 w-full rounded-md border border-white/12 bg-white/5 px-3 text-white outline-none focus:border-signal-cyan" />
              </div>
              <div>
                <label htmlFor="email" className="text-sm font-semibold text-white">
                  E-mail
                </label>
                <input id="email" name="email" type="email" required className="mt-2 min-h-11 w-full rounded-md border border-white/12 bg-white/5 px-3 text-white outline-none focus:border-signal-cyan" />
              </div>
              <div>
                <label htmlFor="message" className="text-sm font-semibold text-white">
                  Co chcete resit
                </label>
                <textarea id="message" name="message" rows={6} required className="mt-2 w-full rounded-md border border-white/12 bg-white/5 px-3 py-3 text-white outline-none focus:border-signal-cyan" />
              </div>
              <button type="submit" className="min-h-11 rounded-md bg-white px-5 py-3 text-sm font-semibold text-graphite-950 transition hover:bg-signal-cyan">
                Odeslat poptavku
              </button>
            </form>
          </Card>
        </div>
      </Section>
    </>
  );
}

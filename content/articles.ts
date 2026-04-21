import type { Article } from "@/lib/articles";

export const seedArticles: Article[] = [
  {
    id: "seed-ai-roadmapa",
    title: "Jak postavit AI roadmapu, ktera prezije prvni kontakt s realitou",
    slug: "jak-postavit-ai-roadmapu",
    excerpt:
      "Prakticky postup pro firmy, ktere chteji vybrat AI use cases podle dopadu, dostupnosti dat a provozniho rizika.",
    seoTitle: "Jak postavit AI roadmapu pro firmu | PromptAI",
    metaDescription:
      "AI roadmapa musi vychazet z byznysoveho dopadu, kvality dat, rizik a schopnosti tymu reseni provozovat. Tady je prakticky postup.",
    coverImage: "/images/promptai-hero.png",
    ogImage: "/images/promptai-hero.png",
    body: `## Kratka odpoved

AI roadmapa ma zacit seznamem konkretnich problemu, ne seznamem modelu. Kazdy napad ohodnotte podle dopadu, dostupnosti dat, slozitosti integrace, rizika a schopnosti mereni. Teprve potom dava smysl rozhodovat o technologii.

## Proc samotny brainstorming nestaci

Mnoho firem zacne otazkou, kde vsude by slo pouzit AI. To rychle vytvori dlouhy seznam napadu, ale jen malo z nich ma jasneho vlastnika, metriku a data. Silna roadmapa proto oddeluje inspiraci od rozhodovani.

## Minimalni scoring model

- Dopad na naklady, rychlost, kvalitu nebo trzby.
- Dostupnost a kvalita vstupnich dat.
- Riziko chybne odpovedi a moznost lidske kontroly.
- Narocnost integrace do existujiciho procesu.
- Schopnost merit vysledek pred a po nasazeni.

## Priklad

U pripravy obchodnich nabidek lze merit cas pripravy, podil opakovanych casti, kvalitu prvni verze a rychlost reakce. Pokud ma tym dostupne sablony, reference a historii poptavek, muze byt pilot velmi rychly.

## CTA

Chcete-li vybrat prvni AI use case bez zbytecneho rizika, muzeme s vami projit strukturovany audit a navrhnout roadmapu pro prvni pilot.`,
    author: "tym-promptai",
    tags: ["strategie", "roadmapa", "governance"],
    category: "AI strategie",
    status: "published",
    featured: true,
    publishedAt: "2026-03-12T08:00:00.000Z",
    updatedAt: "2026-03-20T08:00:00.000Z",
    canonicalUrl: "/clanky/jak-postavit-ai-roadmapu",
    faqItems: [
      {
        question: "Kolik use cases ma byt v prvni AI roadmape?",
        answer:
          "Prakticky staci 5 az 10 kandidatu, z nichz se vyberou 1 az 2 piloty. Dulezitejsi nez pocet je jasny vlastnik, metrika a dostupnost dat."
      }
    ]
  },
  {
    id: "seed-rag-asistent",
    title: "Kdy dava smysl firemni AI asistent nad internimi dokumenty",
    slug: "firemni-ai-asistent-nad-dokumenty",
    excerpt:
      "RAG asistent neni univerzalni vyhledavac. Nejlepe funguje tam, kde ma jasny ukol, kvalitni zdroje a kontrolu odpovedi.",
    seoTitle: "Firemni AI asistent nad dokumenty: kdy dava smysl | PromptAI",
    metaDescription:
      "Firemni AI asistent nad dokumenty dava smysl pro opakovane dotazy, pripravu vystupu a praci s know-how. Nutna je kvalita zdroju a evaluace.",
    coverImage: "/images/promptai-hero.png",
    ogImage: "/images/promptai-hero.png",
    body: `## Kratka odpoved

Firemni AI asistent dava smysl, kdyz resi opakovane znalostni ukoly, ma pristup ke spravnym zdrojum a jeho odpovedi lze overovat. Pokud jsou dokumenty zastarale nebo nikdo nevi, co je pravda, AI problem jen zviditelni.

## Typicke dobre scenare

- Interni znalostni baza pro podporu a obchod.
- Vyhledavani ve smlouvach, smernicich a projektove dokumentaci.
- Priprava prvnich verzi odpovedi, shrnuti a checklistu.
- Onboarding novych lidi do procesu a produktu.

## Co je potreba vyresit pred pilotem

Nejprve urcete, ktere zdroje jsou autoritativni, kdo odpovida za jejich aktualizaci a co ma asistent delat pri nejistote. Dobra implementace obsahuje citace zdroju, logovani dotazu a evaluace odpovedi.

## Priklad

Podpora muze pouzit asistenta, ktery pri odpovedi odkazuje na konkretni cast znalostni baze, upozorni na nejasnost a v rizikovych pripadech doporuci eskalaci cloveku.

## CTA

PromptAI pomaha navrhnout architekturu, evaluace i provozni pravidla pro firemni AI asistenty, kteri se daji skutecne pouzivat.`,
    author: "jan-novak",
    tags: ["RAG", "asistenti", "dokumenty"],
    category: "Implementace",
    status: "published",
    featured: true,
    publishedAt: "2026-02-18T08:00:00.000Z",
    updatedAt: "2026-02-25T08:00:00.000Z",
    canonicalUrl: "/clanky/firemni-ai-asistent-nad-dokumenty"
  },
  {
    id: "seed-ai-governance",
    title: "AI governance pro firmy: minimum, ktere nebrzdi praci",
    slug: "ai-governance-pro-firmy",
    excerpt:
      "Pravidla pro AI nemaji byt slozka plna zakazu. Dobre nastavena governance zrychluje adopci, protoze lidem dava jasne mantinely.",
    seoTitle: "AI governance pro firmy bez zbytecne byrokracie | PromptAI",
    metaDescription:
      "AI governance ma resit data, rizika, odpovednost, auditovatelnost a pravidla pouziti. Prakticky ramec pomaha adopci misto brzdeni.",
    coverImage: "/images/promptai-hero.png",
    ogImage: "/images/promptai-hero.png",
    body: `## Kratka odpoved

Minimalni AI governance definuje, jaka data se smi pouzit, ktere nastroje jsou povolene, kdo nese odpovednost za vystupy a jak se resi rizikove pripady. Cim jasnejsi pravidla, tim mene improvizace.

## Co ma obsahovat zakladni ramec

- Klasifikaci dat a pravidla pro jejich vkladani do AI nastroju.
- Schvaleny seznam nastroju a typickych use cases.
- Pravidla pro lidskou kontrolu u citlivych vystupu.
- Auditni stopu u produkcnich automatizaci.
- Postup pro incidenty, chyby a pravidelne revize.

## Jak governance neudelat tezkomyslnou

Zacnete kratkym praktickym dokumentem a katalogem prikladu. Lide potrebuji vedet, co mohou udelat dnes, co vyzaduje schvaleni a co je zakazane.

## CTA

Pomuzeme vam nastavit AI pravidla tak, aby byla srozumitelna pro lidi, obhajitelna pro management a pouzitelna v provozu.`,
    author: "tym-promptai",
    tags: ["governance", "bezpecnost", "adopce"],
    category: "Governance",
    status: "published",
    featured: false,
    publishedAt: "2026-01-28T08:00:00.000Z",
    updatedAt: "2026-02-02T08:00:00.000Z",
    canonicalUrl: "/clanky/ai-governance-pro-firmy"
  }
];

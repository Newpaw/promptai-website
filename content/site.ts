export const siteConfig = {
  name: "PromptAI s.r.o.",
  shortName: "PromptAI",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://promptai.cz",
  locale: "cs_CZ",
  description:
    "PromptAI s.r.o. navrhuje, zavadi a rozviji prakticke AI systemy pro firmy, ktere chteji zautomatizovat znalostni praci a ziskat meritelny dopad.",
  email: "hello@promptai.cz",
  phone: "+420 000 000 000",
  address: {
    country: "CZ",
    locality: "Praha",
    region: "Hlavni mesto Praha"
  },
  bookingUrl: "/kontakt",
  socialLinks: ["https://www.linkedin.com/company/promptai-cz"]
};

export const navItems = [
  { href: "/sluzby", label: "Sluzby" },
  { href: "/reseni", label: "Reseni" },
  { href: "/o-nas", label: "O nas" },
  { href: "/clanky", label: "Clanky" },
  { href: "/kontakt", label: "Kontakt" }
];

export const services = [
  {
    title: "AI strategie a roadmapping",
    description:
      "Prevedeme moznosti AI do prioritizovaneho planu, ktery vychazi z dat, procesu, rizik a realne navratnosti.",
    outcome: "Jasne use cases, odhad dopadu, rizika a poradi implementace."
  },
  {
    title: "Firemni AI asistenti",
    description:
      "Stavime asistenty nad internimi znalostmi, dokumenty a nastroji tak, aby pomahali tymum, ne jen odpovidali obecnymi frázemi.",
    outcome: "Rychlejsi prace s know-how, mene rutiny a konzistentnejsi vystupy."
  },
  {
    title: "Automatizace znalostnich procesu",
    description:
      "Navrhujeme workflow pro podporu obchodu, zakaznicke pece, back office, HR, compliance a produktovych tymu.",
    outcome: "Mene manualni prace, kratsi lead time a lepsi dohledatelnost."
  },
  {
    title: "AI governance a bezpecnost",
    description:
      "Nastavime pravidla, evals, auditovatelnost, praci s daty a provozni mantinely pro odpovedne nasazeni AI.",
    outcome: "Kontrolovatelne pouzivani AI bez zbytecneho brzdeni inovace."
  },
  {
    title: "Prototypy a produkcni implementace",
    description:
      "Od rychleho overeni prinosu po produkcni reseni s integracemi, monitoringem a iterativnim zlepsovanim.",
    outcome: "MVP, ktere se da merit, udrzovat a bezpecne rozsirovat."
  },
  {
    title: "Skoleni pro tymy a management",
    description:
      "Ucime prakticke postupy pro praci s AI v kontextu role, odpovednosti a firemnich dat.",
    outcome: "Tymy vi, kdy AI pouzit, jak overovat vystupy a kde jsou hranice."
  }
];

export const trustDrivers = [
  {
    title: "Business-first pristup",
    description:
      "Nezaciname modelem, ale problemem, metrikou a procesem. Technologie prichazi az ve chvili, kdy dava smysl."
  },
  {
    title: "Dukaz misto dojmu",
    description:
      "Kazdy use case navrhujeme s merenim kvality, navratnosti a provoznich rizik uz od zacatku."
  },
  {
    title: "Bezpecne provozni navrhy",
    description:
      "Resime pristupy k datum, auditovatelnost, fallback scenare i to, co se ma stat pri nejistote modelu."
  },
  {
    title: "Predani know-how",
    description:
      "Cilem neni zavislost na dodavateli. Dokumentujeme rozhodnuti a ucime tymy reseni pouzivat i zlepsovat."
  }
];

export const useCases = [
  {
    title: "Obchodni tym potrebuje rychlejsi pripravu nabidek",
    description:
      "AI asistent najde relevantni reference, shrne pozadavky, pripravi prvni verzi odpovedi a upozorni na chybejici vstupy.",
    metric: "Desitky minut usetrenych na kazde kvalifikovane poptavce."
  },
  {
    title: "Zakaznicka podpora chce presnejsi odpovedi",
    description:
      "Napojeni na znalostni bazi, historii problemu a pravidla eskalace pomuze zkratit cas reseni bez ztraty kontroly.",
    metric: "Rychlejsi first response a konzistentnejsi kvalita odpovedi."
  },
  {
    title: "Management potrebuje prehled z dokumentu",
    description:
      "System vytahuje rozhodnuti, rizika, zavazky a otevrene body ze smluv, zapisu a projektovych materialu.",
    metric: "Lepsi dohledatelnost a mene slepych mist v rozhodovani."
  },
  {
    title: "Firma chce zavest AI bez chaosu",
    description:
      "Pravidla pouzivani, katalog use cases, skoleni a pilotni implementace daji lidem jasny ramec a rychle vysledky.",
    metric: "Rizena adopce misto nahodneho experimentovani."
  }
];

export const homeFaq = [
  {
    question: "Pro koho je PromptAI vhodne?",
    answer:
      "Pro firmy, ktere maji znalostni procesy, opakujici se praci s dokumenty, interni know-how nebo potrebu zavest AI kontrolovane a s meritelny dopadem."
  },
  {
    question: "Dodavate jen strategii, nebo i implementaci?",
    answer:
      "Oboji. Umime zacit auditem a roadmapou, ale take navrhnout prototyp, produkcni reseni, integrace, governance a provozni metriky."
  },
  {
    question: "Musi firma predem vedet, jaky AI nastroj chce?",
    answer:
      "Nemusi. Spravny vyber modelu, architektury a nastroju vyplyva z dat, rizik, cilove metriky a provozniho prostredi."
  },
  {
    question: "Jak rychle lze overit prvni use case?",
    answer:
      "Typicky behem nekolika tydnu, pokud jsou dostupna data, vlastnik procesu a jasne kriterium uspechu. U slozitejsich integraci pocitame s delsim pilotem."
  }
];

export const legalLinks = [
  { href: "/ochrana-soukromi", label: "Ochrana soukromi" },
  { href: "/obchodni-podminky", label: "Podminky" },
  { href: "/cookies", label: "Cookies" }
];

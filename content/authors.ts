export type Author = {
  name: string;
  slug: string;
  role: string;
  bio: string;
  expertise: string[];
  sameAs?: string[];
};

export const authors: Author[] = [
  {
    name: "Tym PromptAI",
    slug: "tym-promptai",
    role: "AI consultants & builders",
    bio: "Tym PromptAI propojuje produktove mysleni, navrh AI workflow, technickou implementaci a governance. Piseme o praktickem zavadení AI ve firmach bez hype a bez zkratek, ktere nejdou provozovat.",
    expertise: ["AI strategie", "automatizace procesu", "RAG systemy", "AI governance"],
    sameAs: ["https://www.linkedin.com/company/promptai-cz"]
  },
  {
    name: "Jan Novak",
    slug: "jan-novak",
    role: "AI implementation lead",
    bio: "Jan se venuje navrhu firemnich AI asistentu, evaluacim kvality a prevodu prototypu do udrzitelneho provozu.",
    expertise: ["firemni asistenti", "evals", "bezpecnost AI", "integrace"]
  }
];

export function getAuthorBySlug(slug: string) {
  return authors.find((author) => author.slug === slug);
}

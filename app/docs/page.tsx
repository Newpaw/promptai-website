import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { SwaggerUi } from "@/components/docs/swagger-ui";
import { absoluteUrl } from "@/lib/url";

export const metadata: Metadata = {
  title: "API dokumentace",
  description: "Swagger UI a OpenAPI popis REST API pro spravu clanku, medii a admin pristupu.",
  alternates: {
    canonical: "/docs"
  },
  openGraph: {
    title: "API dokumentace | PromptAI",
    description: "Swagger UI a OpenAPI popis REST API pro spravu clanku, medii a admin pristupu.",
    url: absoluteUrl("/docs")
  }
};

export default function DocsPage() {
  return (
    <>
      <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui.css" />
      <section className="border-b border-white/10 bg-graphite-950">
        <Container className="py-12 md:py-16">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-signal-cyan">OpenAPI</p>
          <div className="mt-4 grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
            <div>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-white md:text-6xl">
                REST API dokumentace
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/68">
                Swagger UI nacita OpenAPI popis z verejneho endpointu. Write endpointy zustavaji chranene
                admin session cookie nebo scoped API key v hlavicce <code>x-api-key</code>.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 lg:justify-end">
              <Link
                href="/openapi.json"
                className="rounded-md bg-white px-4 py-3 text-sm font-semibold text-graphite-950 transition hover:bg-signal-cyan"
              >
                OpenAPI JSON
              </Link>
              <Link
                href="/admin/clanky"
                className="rounded-md border border-white/14 px-4 py-3 text-sm font-semibold text-white/78 transition hover:border-signal-cyan/50 hover:text-white"
              >
                Admin clanky
              </Link>
            </div>
          </div>
        </Container>
      </section>

      <section className="bg-white py-4 md:py-8">
        <Container className="max-w-[1440px]">
          <div className="overflow-hidden rounded-lg border border-graphite-200 bg-white shadow-card">
            <SwaggerUi specUrl="/openapi.json" />
          </div>
        </Container>
      </section>
    </>
  );
}

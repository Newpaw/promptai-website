import Link from "next/link";
import { navItems } from "@/content/site";
import { Container } from "@/components/ui";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-graphite-950/88 backdrop-blur-xl">
      <Container className="flex min-h-16 items-center justify-between gap-4">
        <Link
          href="/"
          className="group inline-flex items-center gap-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal-cyan"
          aria-label="PromptAI home"
        >
          <span className="grid size-9 place-items-center rounded-md border border-signal-cyan/40 bg-signal-cyan/10 text-sm font-black text-signal-cyan shadow-glow">
            P
          </span>
          <span className="font-display text-base font-semibold text-white">PromptAI</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Hlavni navigace">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/7 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-signal-cyan"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <Link
          href="/kontakt"
          className="hidden min-h-10 items-center rounded-md bg-white px-4 py-2 text-sm font-semibold text-graphite-950 transition hover:bg-signal-cyan focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal-cyan md:inline-flex"
        >
          Domluvit konzultaci
        </Link>

        <details className="group relative md:hidden">
          <summary className="flex min-h-10 cursor-pointer list-none items-center rounded-md border border-white/15 px-3 text-sm font-semibold text-white marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal-cyan">
            Menu
          </summary>
          <div className="absolute right-0 top-12 w-64 rounded-lg border border-white/12 bg-graphite-900 p-3 shadow-card">
            <nav className="grid gap-1" aria-label="Mobilni navigace">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-md px-3 py-3 text-sm font-medium text-white/78 hover:bg-white/8 hover:text-white"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                href="/kontakt"
                className="mt-2 rounded-md bg-white px-3 py-3 text-sm font-semibold text-graphite-950"
              >
                Domluvit konzultaci
              </Link>
            </nav>
          </div>
        </details>
      </Container>
    </header>
  );
}

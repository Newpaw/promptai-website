import Link from "next/link";
import { legalLinks, navItems, siteConfig } from "@/content/site";
import { Container } from "@/components/ui";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-graphite-950">
      <Container className="grid gap-10 py-12 md:grid-cols-[1.2fr_1fr_1fr]">
        <div>
          <Link href="/" className="font-display text-lg font-semibold text-white">
            PromptAI s.r.o.
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-6 text-white/62">{siteConfig.description}</p>
          <p className="mt-4 text-sm text-white/56">{siteConfig.address.locality}, Ceska republika</p>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-white/56">Web</h2>
          <div className="mt-4 grid gap-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-white/70 hover:text-white">
                {item.label}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.18em] text-white/56">Pravni</h2>
          <div className="mt-4 grid gap-2">
            {legalLinks.map((item) => (
              <Link key={item.href} href={item.href} className="text-sm text-white/70 hover:text-white">
                {item.label}
              </Link>
            ))}
          </div>
          <p className="mt-6 text-xs text-white/44">
            © {new Date().getFullYear()} {siteConfig.name}
          </p>
        </div>
      </Container>
    </footer>
  );
}

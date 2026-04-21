import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { adminCookieName, parseAdminSessionCookie } from "@/lib/admin/auth";
import { Container } from "@/components/ui";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const session = parseAdminSessionCookie(cookieStore.get(adminCookieName)?.value);
  if (!session) redirect("/admin/login");

  return (
    <section className="min-h-[calc(100svh-4rem)] bg-graphite-950">
      <div className="border-b border-white/10 bg-graphite-900/70">
        <Container className="flex min-h-16 flex-col justify-center gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-signal-cyan">PromptAI admin</p>
            <p className="mt-1 text-sm text-white/62">Prihlasen: {session.username}</p>
          </div>
          <nav className="flex flex-wrap items-center gap-2" aria-label="Admin navigace">
            <Link href="/admin/clanky" className="rounded-md border border-white/12 px-3 py-2 text-sm font-semibold text-white/78 hover:border-signal-cyan/50">
              Clanky
            </Link>
            <Link href="/admin/audit" className="rounded-md border border-white/12 px-3 py-2 text-sm font-semibold text-white/78 hover:border-signal-cyan/50">
              Audit
            </Link>
            <Link href="/" className="rounded-md border border-white/12 px-3 py-2 text-sm font-semibold text-white/78 hover:border-signal-cyan/50">
              Web
            </Link>
          </nav>
        </Container>
      </div>
      {children}
    </section>
  );
}

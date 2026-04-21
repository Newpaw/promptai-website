import type { Metadata } from "next";
import { LoginForm } from "@/components/admin/login-form";
import { Container } from "@/components/ui";

export const metadata: Metadata = {
  title: "Admin login | PromptAI",
  robots: {
    index: false,
    follow: false
  }
};

export default function AdminLoginPage() {
  return (
    <section className="min-h-[calc(100svh-4rem)] border-b border-white/10 bg-[radial-gradient(circle_at_30%_0%,rgba(82,224,217,0.14),transparent_36%),#050607] py-16">
      <Container>
        <div className="mx-auto max-w-md rounded-lg border border-white/10 bg-white/[0.045] p-6 shadow-card">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-signal-cyan">PromptAI admin</p>
          <h1 className="mt-4 font-display text-3xl font-semibold text-white">Prihlaseni</h1>
          <p className="mt-3 text-sm leading-6 text-white/64">
            Administrace slouzi pro spravu clanku, publikaci a medii.
          </p>
          <div className="mt-8">
            <LoginForm />
          </div>
        </div>
      </Container>
    </section>
  );
}

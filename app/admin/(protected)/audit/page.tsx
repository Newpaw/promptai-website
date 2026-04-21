import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { listAuditEvents } from "@/lib/audit-events";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Audit log | PromptAI admin",
  robots: {
    index: false,
    follow: false
  }
};

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("cs-CZ", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  }).format(new Date(value));
}

function statusClass(status: number) {
  if (status >= 500) return "border-red-400/30 bg-red-500/10 text-red-100";
  if (status >= 400) return "border-signal-amber/30 bg-signal-amber/10 text-signal-amber";
  if (status >= 200 && status < 300) return "border-emerald-400/30 bg-emerald-500/10 text-emerald-100";
  return "border-white/12 bg-white/5 text-white/68";
}

export default function AdminAuditPage() {
  const events = listAuditEvents(150);

  return (
    <Container className="py-8">
      <div className="mb-6">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-signal-cyan">SQLite audit</p>
        <h1 className="mt-3 font-display text-3xl font-semibold text-white sm:text-5xl">Audit log</h1>
        <p className="mt-3 max-w-3xl text-sm leading-6 text-white/60">
          Posledni bezpecnostni a publikační udalosti ulozene v tabulce `audit_events`.
        </p>
      </div>

      <div className="overflow-hidden rounded-lg border border-white/10 bg-white/[0.045] shadow-card">
        <div className="grid grid-cols-[1.1fr_0.8fr_0.5fr_0.8fr] gap-3 border-b border-white/10 px-4 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white/50 max-lg:hidden">
          <span>Cas</span>
          <span>Typ</span>
          <span>Status</span>
          <span>Actor / zprava</span>
        </div>
        {events.length ? (
          <div className="divide-y divide-white/10">
            {events.map((event) => (
              <details key={event.id} className="group px-4 py-4">
                <summary className="grid cursor-pointer list-none gap-3 text-sm marker:hidden lg:grid-cols-[1.1fr_0.8fr_0.5fr_0.8fr]">
                  <time dateTime={event.createdAt} className="text-white/68">
                    {formatDateTime(event.createdAt)}
                  </time>
                  <span className="font-semibold text-white">{event.type}</span>
                  <span className={`w-fit rounded-full border px-2 py-1 text-xs font-semibold ${statusClass(event.status)}`}>
                    {event.status}
                  </span>
                  <span className="truncate text-white/62">{event.actor || event.message || "system"}</span>
                </summary>
                <div className="mt-4 grid gap-3 rounded-md border border-white/10 bg-graphite-950/60 p-4 text-sm text-white/64 md:grid-cols-2">
                  <p>
                    <span className="font-semibold text-white">IP:</span> {event.ip || "-"}
                  </p>
                  <p>
                    <span className="font-semibold text-white">Article ID:</span> {event.articleId || "-"}
                  </p>
                  <p className="md:col-span-2">
                    <span className="font-semibold text-white">Message:</span> {event.message || "-"}
                  </p>
                  <pre className="max-h-72 overflow-auto rounded-md bg-black/35 p-3 text-xs leading-5 text-white/68 md:col-span-2">
                    {JSON.stringify(JSON.parse(event.eventJson), null, 2)}
                  </pre>
                </div>
              </details>
            ))}
          </div>
        ) : (
          <p className="px-4 py-8 text-sm text-white/62">Zatim nejsou ulozene zadne auditni udalosti.</p>
        )}
      </div>
    </Container>
  );
}

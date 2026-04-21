import clsx from "clsx";
import Link from "next/link";
import type { ReactNode } from "react";

export function Container({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={clsx("mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8", className)}>{children}</div>;
}

export function Section({
  children,
  className,
  id
}: {
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section id={id} className={clsx("py-16 sm:py-20 lg:py-24", className)}>
      <Container>{children}</Container>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-signal-cyan">
      {children}
    </p>
  );
}

export function ButtonLink({
  href,
  children,
  variant = "primary"
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary";
}) {
  return (
    <Link
      href={href}
      className={clsx(
        "inline-flex min-h-11 items-center justify-center rounded-md px-5 py-3 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-signal-cyan",
        variant === "primary"
          ? "bg-white text-graphite-950 hover:bg-signal-cyan"
          : "border border-white/18 bg-white/5 text-white hover:border-signal-cyan/70 hover:bg-signal-cyan/10"
      )}
    >
      {children}
    </Link>
  );
}

export function Card({
  children,
  className
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={clsx(
        "rounded-lg border border-white/10 bg-white/[0.045] p-5 shadow-card backdrop-blur-sm transition hover:border-signal-cyan/35 hover:bg-white/[0.065]",
        className
      )}
    >
      {children}
    </article>
  );
}

export function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div className="border-l border-signal-cyan/45 pl-4">
      <p className="font-display text-2xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-sm text-white/62">{label}</p>
    </div>
  );
}

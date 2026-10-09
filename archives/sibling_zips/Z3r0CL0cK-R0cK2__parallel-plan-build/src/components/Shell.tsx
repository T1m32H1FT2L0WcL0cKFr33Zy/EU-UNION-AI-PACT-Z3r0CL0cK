import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";

const NAV = [
  { to: "/", label: "Command" },
  { to: "/dashboard", label: "Telemetry" },
  { to: "/agents", label: "Agents" },
  { to: "/audit", label: "Audit" },
  { to: "/resonance", label: "Resonance" },
  { to: "/focus", label: "Focus" },
  { to: "/terminal", label: "Terminal" },
  { to: "/architecture", label: "Architecture" },
] as const;

export function Shell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="size-2.5 rounded-full bg-primary pulse-signal" aria-hidden />
            <span className="font-mono text-sm tracking-[0.2em] text-foreground">RESONANCE IDE</span>
          </Link>
          <nav className="flex flex-wrap gap-1">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "bg-secondary text-primary" }}
                className="rounded-md px-2.5 py-1 font-mono text-xs tracking-wide text-muted-foreground transition-colors hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8">
          <p className="label-caps">Swarm Resonance Engine v2.0</p>
          <h1 className="mt-1 text-3xl font-semibold text-foreground">{title}</h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">{subtitle}</p>
        </div>
        {children}
      </main>

      <footer className="mx-auto max-w-7xl px-4 py-10 font-mono text-[11px] text-muted-foreground">
        822 AGENTS · 333 → 11 → 1 · ZERO-TRUST · ZERO-CACHE · SINGLE SOURCE OF TRUTH
      </footer>
    </div>
  );
}

export function Panel({
  title,
  hint,
  children,
  className = "",
}: {
  title: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`panel p-4 ${className}`}>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 className="label-caps">{title}</h2>
        {hint ? <span className="font-mono text-[11px] text-muted-foreground">{hint}</span> : null}
      </div>
      {children}
    </section>
  );
}

export function Stat({
  label,
  value,
  tone = "default",
}: {
  label: string;
  value: string;
  tone?: "default" | "signal" | "warn" | "bad" | "good";
}) {
  const toneClass =
    tone === "signal"
      ? "text-primary"
      : tone === "warn"
        ? "text-warning"
        : tone === "bad"
          ? "text-destructive"
          : tone === "good"
            ? "text-success"
            : "text-foreground";
  return (
    <div className="rounded-md border border-border bg-secondary/40 px-3 py-2">
      <div className="label-caps">{label}</div>
      <div className={`mt-1 truncate font-mono text-sm ${toneClass}`} title={value}>
        {value}
      </div>
    </div>
  );
}

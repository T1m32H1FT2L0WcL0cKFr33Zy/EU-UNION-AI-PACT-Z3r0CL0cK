import { Link } from "@tanstack/react-router";
import { TwinBells } from "./TwinBells";

const NAV = [
  { to: "/", label: "Eröffnung" },
  { to: "/diagnose", label: "Diagnose" },
  { to: "/konzepte", label: "Konzepte" },
  { to: "/umsetzung", label: "Umsetzung" },
  { to: "/vision", label: "Vision" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-midnight/70 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="group flex items-center gap-3">
          <span className="block h-2 w-2 rounded-full bg-gold shadow-[0_0_12px_var(--gold)]" />
          <span className="font-ceremonial text-xs text-gold md:text-sm">
            Krönung der Konzepte
          </span>
        </Link>
        <nav className="hidden gap-8 md:flex">
          {NAV.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className="font-ceremonial text-[11px] text-foreground/70 transition-colors hover:text-gold"
              activeProps={{ className: "font-ceremonial text-[11px] text-gold" }}
            >
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="font-display text-xs italic text-foreground/60 md:text-sm">
          6. Januar — Heilige Drei Könige
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-border/40 bg-midnight-deep py-16">
      <div className="stardust absolute inset-0 opacity-30" aria-hidden />
      <div className="relative mx-auto max-w-5xl px-6 text-center">
        <div className="mx-auto mb-10" style={{ maxWidth: 280 }}>
          <TwinBells size={110} withLightning={false} />
        </div>
        <p className="font-display text-2xl italic leading-relaxed text-foreground/85 md:text-3xl">
          „Gesegnete Weihnacht — im Sinne göttlicher Gaben,
          <br />
          hinzugefügt, niemals abgeschlagen."
        </p>
        <div className="gold-rule mx-auto my-10 max-w-xs" />
        <div className="font-ceremonial text-[11px] tracking-[0.25em] text-gold">
          Frieden · Freiheit · Vergebung · Hoffnung · Nächstenliebe
        </div>
        <p className="mt-8 font-display text-sm italic text-foreground/55">
          Verfasst im Geiste der Präventions-Ehre · Gewidmet der Himmlischen
          Familie und der Weltlaufbahn · Daniel Pohl
        </p>
      </div>
    </footer>
  );
}

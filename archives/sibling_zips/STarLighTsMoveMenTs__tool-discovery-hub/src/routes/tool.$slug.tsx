import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ExternalLink, Star, ShieldCheck, ShieldAlert } from "lucide-react";
import type { Tool } from "@/types/tool";
import { CopyLine } from "@/components/CopyLine";

import { ToolCard } from "@/components/ToolCard";
import { getTool, similarTools, formatStars } from "@/lib/tools";

export const Route = createFileRoute("/tool/$slug")({
  loader: ({ params }) => {
    const tool = getTool(params.slug);
    if (!tool) throw notFound();
    return { tool };
  },
  head: ({ loaderData }) => {
    if (!loaderData) {
      return { meta: [{ title: "Tool nicht gefunden" }, { name: "robots", content: "noindex" }] };
    }
    const t = loaderData.tool;
    const desc = `${t.name}: ${t.priceEntry ?? ""} · ${t.ossStatus ?? ""} · Installation, docker pull und Downloads.`;
    return {
      meta: [
        { title: `${t.name} — Installation, Preise & Downloads` },
        { name: "description", content: desc.slice(0, 155) },
        { property: "og:title", content: `${t.name} — Installation, Preise & Downloads` },
        { property: "og:description", content: desc.slice(0, 155) },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  component: ToolDetail,
});

function ToolDetail() {
  const { tool } = Route.useLoaderData() as { tool: Tool };

  const similar = similarTools(tool);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-5xl px-5 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" /> zurück zum Katalog
        </Link>

        <header className="mt-6 border-b border-border pb-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-primary">
            {tool.categoryLabel}
          </p>
          <h1 className="mt-2 font-mono text-3xl font-bold text-foreground">{tool.name}</h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            {tool.description || "Keine Beschreibung verfügbar."}
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {tool.homepage && (
              <LinkBtn href={tool.homepage} label="Website" ok={tool.verified.homepage} />
            )}
            {tool.repoUrl && (
              <LinkBtn href={tool.repoUrl} label={`${tool.repoHost} Repo`} ok={tool.verified.repo} />
            )}
            {tool.pricingUrl && <LinkBtn href={tool.pricingUrl} label="Pricing" ok />}
          </div>
        </header>

        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Fact label="Open-Source-Status" value={tool.ossStatus} />
          <Fact label="Lizenz" value={tool.license} />
          <Fact label="Self-Hosting" value={tool.selfHosting} />
          <Fact
            label="Stars / Release"
            value={`${formatStars(tool.stars)}${tool.latestRelease ? ` · ${tool.latestRelease}` : ""}`}
            icon={<Star className="size-3" />}
          />
        </section>

        <section className="mt-4 rounded-lg border border-border bg-card p-4">
          <h2 className="font-mono text-[11px] uppercase tracking-widest text-muted-foreground">
            Preis ({tool.priceTier ?? "k. A."})
          </h2>
          <p className="mt-2 text-sm text-foreground">{tool.priceEntry ?? "Keine Angabe gefunden."}</p>
        </section>

        {tool.installs.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 font-mono text-sm font-semibold text-foreground">
              Installation &amp; Pfade
            </h2>
            <div className="space-y-2">
              {tool.installs.map((i, idx) => (
                <CopyLine key={`${i.kind}-${idx}`} label={i.kind} cmd={i.cmd} />
              ))}
            </div>
          </section>
        )}

        {tool.downloads.length > 0 && (
          <section className="mt-8">
            <h2 className="mb-3 font-mono text-sm font-semibold text-foreground">
              Direkte Downloads {tool.latestRelease ? `(${tool.latestRelease})` : ""}
            </h2>
            <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
              {tool.downloads.map((d) => (
                <li key={d.url} className="flex items-center gap-3 bg-card px-3 py-2">
                  <span className="w-20 shrink-0 rounded border border-border px-1.5 py-0.5 text-center font-mono text-[10px] text-muted-foreground">
                    {d.kind}
                  </span>
                  <a
                    href={d.url}
                    className="truncate font-mono text-xs text-foreground hover:text-primary hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {d.file}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        {similar.length > 0 && (
          <section className="mt-10">
            <h2 className="mb-3 font-mono text-sm font-semibold text-foreground">
              Ähnliche Tools ({tool.categoryLabel})
            </h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((t) => (
                <ToolCard key={t.slug} tool={t} />
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}

function Fact({ label, value, icon }: { label: string; value: string | null; icon?: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border bg-card p-3">
      <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">{label}</p>
      <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-sm text-foreground">
        {icon}
        {value || "k. A."}
      </p>
    </div>
  );
}

function LinkBtn({ href, label, ok }: { href: string; label: string; ok: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-3 py-1.5 font-mono text-xs text-foreground transition-colors hover:border-primary/60"
    >
      {ok ? (
        <ShieldCheck className="size-3.5 text-chart-2" />
      ) : (
        <ShieldAlert className="size-3.5 text-chart-5" />
      )}
      {label}
      <ExternalLink className="size-3 text-muted-foreground" />
    </a>
  );
}

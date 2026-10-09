import { GLOSSARY } from "@/data/portals";

export function Glossary() {
  return (
    <dl className="grid gap-px border border-border bg-border sm:grid-cols-2">
      {GLOSSARY.map((entry) => (
        <div key={entry.term} className="bg-card p-5">
          <dt className="font-mono text-xs uppercase tracking-widest text-primary">
            {entry.term}
          </dt>
          <dd className="mt-2 text-sm leading-relaxed text-foreground/85">{entry.definition}</dd>
        </div>
      ))}
    </dl>
  );
}

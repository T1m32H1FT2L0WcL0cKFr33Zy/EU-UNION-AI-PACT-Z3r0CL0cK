import { CHAIN } from "@/data/portals";

export function ChainDiagram() {
  return (
    <div className="overflow-x-auto pb-2">
      <ol className="flex min-w-max items-stretch gap-0">
        {CHAIN.map((step, i) => (
          <li key={step} className="flex items-center">
            <div className="border border-border bg-card px-4 py-3">
              <span className="block font-mono text-[10px] tracking-widest text-muted-foreground">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="block text-sm text-foreground">{step}</span>
            </div>
            {i < CHAIN.length - 1 && (
              <span aria-hidden className="h-px w-6 bg-border sm:w-10" />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ExternalLink, ShieldCheck, Sparkles, Loader2 } from "lucide-react";
import { ENTITY_TYPE_LABEL, STATUS_LABEL, parseCLevel, scoreLabel, type Entity } from "@/lib/entities";
import { researchEntity, validateLei } from "@/lib/entities.functions";
import { EntityDepth } from "@/components/EntityDepth";
import { toast } from "sonner";

export function EntityDetail({
  entity,
  open,
  onOpenChange,
}: {
  entity: Entity | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const research = useServerFn(researchEntity);
  const validate = useServerFn(validateLei);
  const [loadingResearch, setLoadingResearch] = useState(false);
  const [loadingLei, setLoadingLei] = useState(false);
  const [aiOutput, setAiOutput] = useState<Awaited<ReturnType<typeof research>> | null>(null);
  const [leiOutput, setLeiOutput] = useState<Awaited<ReturnType<typeof validate>> | null>(null);

  if (!entity) return null;
  const score = scoreLabel(entity.audit_score);
  const cLevel = parseCLevel(entity.c_level);

  const handleResearch = async () => {
    setLoadingResearch(true);
    setAiOutput(null);
    try {
      const result = await research({
        data: {
          name: entity.name,
          country: entity.country,
          type: entity.type,
          website: entity.website ?? undefined,
        },
      });
      setAiOutput(result);
    } catch (e) {
      toast.error("Recherche fehlgeschlagen");
      console.error(e);
    } finally {
      setLoadingResearch(false);
    }
  };

  const handleValidateLei = async () => {
    if (!entity.lei) return;
    setLoadingLei(true);
    setLeiOutput(null);
    try {
      const result = await validate({ data: { lei: entity.lei } });
      setLeiOutput(result);
      toast[result.valid ? "success" : "error"](
        result.valid ? `LEI aktiv: ${result.status ?? "OK"}` : "LEI nicht gefunden",
      );
    } finally {
      setLoadingLei(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <SheetTitle className="text-xl">{entity.name}</SheetTitle>
              <SheetDescription>
                {ENTITY_TYPE_LABEL[entity.type]} · {entity.country}
              </SheetDescription>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold tabular-nums">{entity.audit_score}</div>
              <Badge
                variant={
                  score.tone === "green" ? "default" : score.tone === "amber" ? "secondary" : "destructive"
                }
              >
                {score.label}
              </Badge>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-6 px-4 pb-8">
          <Section title="Status & Validierung">
            <Field label="Status" value={STATUS_LABEL[entity.status]} />
            <Field
              label="Zuletzt validiert"
              value={entity.last_validated_at ? new Date(entity.last_validated_at).toLocaleString("de-DE") : "—"}
            />
            <Field label="Aufsichtsbehörde" value={entity.regulator ?? "—"} />
            <Field label="NIS-2 konform" value={entity.is_nis2_compliant ? "Ja" : "Nein"} />
          </Section>

          <Section title="URLs">
            <LinkRow label="Website" url={entity.website} />
            <LinkRow label="Developer-Portal" url={entity.dev_portal_url} />
            <LinkRow label="Partner-Portal" url={entity.partner_portal_url} />
          </Section>

          <Section title="Lizenzen & Standards">
            <ChipRow label="Lizenz-Typen" items={entity.license_types} />
            <ChipRow label="ISO-Standards" items={entity.iso_standards} />
          </Section>

          <EntityDepth entityId={entity.id} />


          <Section title="Legal Entity Identifier">
            <div className="flex items-center justify-between">
              <div className="font-mono text-sm">{entity.lei ?? "Kein LEI hinterlegt"}</div>
              {entity.lei && (
                <Button size="sm" variant="outline" onClick={handleValidateLei} disabled={loadingLei}>
                  {loadingLei ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="size-4" />
                  )}
                  GLEIF prüfen
                </Button>
              )}
            </div>
            {leiOutput && (
              <div className="mt-2 rounded-md border bg-muted/30 p-3 text-sm">
                {leiOutput.valid ? (
                  <>
                    <div>
                      <span className="text-muted-foreground">Legal Name: </span>
                      {leiOutput.legalName ?? "—"}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Registration: </span>
                      {leiOutput.status ?? "—"}
                    </div>
                    <div>
                      <span className="text-muted-foreground">Jurisdiktion: </span>
                      {leiOutput.jurisdiction ?? "—"}
                    </div>
                  </>
                ) : (
                  <span className="text-destructive">LEI im GLEIF-Register nicht auffindbar.</span>
                )}
              </div>
            )}
          </Section>

          <Section title="C-Level Management (öffentlich)">
            {cLevel.length === 0 ? (
              <div className="text-sm text-muted-foreground">Keine öffentlich gelisteten Personen erfasst.</div>
            ) : (
              <ul className="space-y-1 text-sm">
                {cLevel.map((p, i) => (
                  <li key={i} className="flex justify-between">
                    <span className="font-medium">{p.name}</span>
                    <span className="text-muted-foreground">{p.role}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title="Kontakt">
            <Field label="Allgemeine E-Mail" value={entity.contact_email ?? "—"} />
            <div className="rounded-md border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-muted-foreground">
              Private E-Mail-Adressen werden aus DSGVO-Gründen nicht erfasst. Erstkontakt erfolgt über
              offizielle Compliance-, Partner- oder Investor-Relations-Kanäle.
            </div>
          </Section>

          {entity.settlement_partners.length > 0 && (
            <Section title="Settlement-Partner">
              <ChipRow label="" items={entity.settlement_partners} />
            </Section>
          )}

          <Section title="Quellen">
            {entity.sources.length === 0 ? (
              <div className="text-sm text-muted-foreground">—</div>
            ) : (
              <ul className="space-y-1 text-sm">
                {entity.sources.map((s, i) => (
                  <li key={i}>
                    <a
                      className="inline-flex items-center gap-1 text-primary hover:underline"
                      href={s}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {s} <ExternalLink className="size-3" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {entity.notes && (
            <Section title="Notizen">
              <p className="text-sm text-muted-foreground">{entity.notes}</p>
            </Section>
          )}

          <Separator />

          <Section title="KI-Recherche-Assistent">
            <p className="text-xs text-muted-foreground">
              Die KI schlägt Felder anhand öffentlich verfügbarer Informationen vor. Ergebnisse müssen
              manuell verifiziert werden, bevor sie übernommen werden.
            </p>
            <Button onClick={handleResearch} disabled={loadingResearch} className="w-full">
              {loadingResearch ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              Recherche starten
            </Button>
            {aiOutput && (
              <div className="mt-3 space-y-2 rounded-md border bg-muted/30 p-3 text-sm">
                <p>{aiOutput.summary}</p>
                {aiOutput.warnings.length > 0 && (
                  <div className="text-xs text-amber-600 dark:text-amber-400">
                    ⚠ {aiOutput.warnings.join(" · ")}
                  </div>
                )}
                <pre className="overflow-x-auto rounded bg-background p-2 text-xs">
                  {JSON.stringify(aiOutput.suggestedFields, null, 2)}
                </pre>
              </div>
            )}
          </Section>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h3>
      <div className="space-y-2">{children}</div>
    </section>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}

function LinkRow({ label, url }: { label: string; url: string | null }) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      {url ? (
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-primary hover:underline"
        >
          {url.replace(/^https?:\/\//, "").slice(0, 40)} <ExternalLink className="size-3" />
        </a>
      ) : (
        <span className="text-muted-foreground">—</span>
      )}
    </div>
  );
}

function ChipRow({ label, items }: { label: string; items: string[] }) {
  if (items.length === 0)
    return (
      <div className="flex justify-between text-sm">
        {label && <span className="text-muted-foreground">{label}</span>}
        <span className="text-muted-foreground">—</span>
      </div>
    );
  return (
    <div className="flex flex-wrap items-center gap-2">
      {label && <span className="text-sm text-muted-foreground">{label}:</span>}
      {items.map((item) => (
        <Badge key={item} variant="outline" className="font-mono text-[10px]">
          {item}
        </Badge>
      ))}
    </div>
  );
}

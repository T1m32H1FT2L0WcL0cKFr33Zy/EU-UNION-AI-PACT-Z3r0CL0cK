import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Download, Search, ShieldCheck, Building2, Landmark, Coins, RefreshCw, Database } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { syncEsmaCasp, seedRealEntities } from "@/lib/sync.functions";
import { toast } from "sonner";
import {
  ENTITY_TYPE_LABEL,
  STATUS_LABEL,
  scoreLabel,
  toCsv,
  type Entity,
} from "@/lib/entities";
import { EntityDetail } from "@/components/EntityDetail";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Sovereign Infrastructure CRM" },
      {
        name: "description",
        content:
          "Öffentliche Compliance-Datenbank für Zentralbanken, Börsen und regulierte Krypto-Marktplätze.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const queryClient = useQueryClient();
  const { data: entities = [], isLoading } = useQuery({
    queryKey: ["entities"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("entities")
        .select("*")
        .order("audit_score", { ascending: false });
      if (error) throw error;
      return data as Entity[];
    },
  });

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [scoreFilter, setScoreFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Entity | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const syncEsma = useServerFn(syncEsmaCasp);
  const seedFn = useServerFn(seedRealEntities);

  const handleEsmaSync = async () => {
    setSyncing(true);
    try {
      const r = await syncEsma({});
      if (r.ok) {
        toast.success(`ESMA-Sync: ${r.total} CASPs (${r.inserted} neu, ${r.updated} aktualisiert)`);
        queryClient.invalidateQueries({ queryKey: ["entities"] });
      } else {
        toast.error(`ESMA-Sync fehlgeschlagen: ${r.error ?? "Unbekannt"}`);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Fehler");
    } finally {
      setSyncing(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const r = await seedFn({});
      if (r.ok) {
        toast.success(`Seed: ${r.central_banks} Zentralbanken + ${r.exchanges} Börsen geladen`);
        queryClient.invalidateQueries({ queryKey: ["entities"] });
      } else {
        toast.error(`Seed fehlgeschlagen: ${r.error ?? "Unbekannt"}`);
      }
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Fehler");
    } finally {
      setSeeding(false);
    }
  };

  const filtered = useMemo(() => {
    return entities.filter((e) => {
      if (typeFilter !== "all" && e.type !== typeFilter) return false;
      if (scoreFilter === "approved" && e.audit_score < 80) return false;
      if (scoreFilter === "review" && (e.audit_score < 50 || e.audit_score >= 80)) return false;
      if (scoreFilter === "insufficient" && e.audit_score >= 50) return false;
      if (search) {
        const q = search.toLowerCase();
        return (
          e.name.toLowerCase().includes(q) ||
          e.country.toLowerCase().includes(q) ||
          (e.regulator ?? "").toLowerCase().includes(q) ||
          e.license_types.some((l) => l.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [entities, search, typeFilter, scoreFilter]);

  const stats = useMemo(() => {
    const counts = { central_bank: 0, exchange: 0, crypto_marketplace: 0 };
    for (const e of entities) counts[e.type]++;
    const approved = entities.filter((e) => e.audit_score >= 80).length;
    return { ...counts, approved, total: entities.length };
  }, [entities]);

  const handleExport = () => {
    const csv = toCsv(filtered);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", `infrastructure-crm-${new Date().toISOString().slice(0, 10)}.csv`);
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="mx-auto max-w-7xl px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Sovereign Infrastructure CRM</h1>
              <p className="text-sm text-muted-foreground">
                Öffentliche Compliance-Datenbank · Zentralbanken · Börsen · Regulierte Krypto-Marktplätze
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <StatCard
            icon={<Landmark className="size-4" />}
            label="Zentralbanken"
            value={stats.central_bank}
          />
          <StatCard icon={<Building2 className="size-4" />} label="Börsen" value={stats.exchange} />
          <StatCard
            icon={<Coins className="size-4" />}
            label="Krypto-Marktplätze"
            value={stats.crypto_marketplace}
          />
          <StatCard
            icon={<ShieldCheck className="size-4" />}
            label="Approved (Score ≥ 80)"
            value={stats.approved}
            accent
          />
        </div>

        <Card>
          <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="text-sm">
              <div className="font-medium">Datenquellen</div>
              <div className="text-xs text-muted-foreground">
                BIS/IMF Zentralbanken · WFE/FESE Börsen · ESMA MiCA CASP Live-Register
              </div>
            </div>
            <div className="flex gap-2">
              <Button onClick={handleSeed} disabled={seeding} variant="outline">
                <Database className={`size-4 ${seeding ? "animate-pulse" : ""}`} />
                {seeding ? "Lade BIS/WFE…" : "BIS + WFE seeden"}
              </Button>
              <Button onClick={handleEsmaSync} disabled={syncing}>
                <RefreshCw className={`size-4 ${syncing ? "animate-spin" : ""}`} />
                {syncing ? "ESMA-Sync läuft…" : "ESMA MiCA-Sync"}
              </Button>
            </div>
          </CardContent>
        </Card>


        <Card>
          <CardContent className="space-y-4 p-4">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative flex-1 min-w-64">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Name, Land, Aufsicht, Lizenz suchen..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Typen</SelectItem>
                  <SelectItem value="central_bank">Zentralbanken</SelectItem>
                  <SelectItem value="exchange">Börsen</SelectItem>
                  <SelectItem value="crypto_marketplace">Krypto-Marktplätze</SelectItem>
                </SelectContent>
              </Select>
              <Select value={scoreFilter} onValueChange={setScoreFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Alle Audit-Scores</SelectItem>
                  <SelectItem value="approved">Approved (≥ 80)</SelectItem>
                  <SelectItem value="review">Review (50–79)</SelectItem>
                  <SelectItem value="insufficient">Insufficient (&lt; 50)</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleExport} variant="outline">
                <Download className="size-4" />
                CSV Export
              </Button>
            </div>
            <div className="text-xs text-muted-foreground">
              {filtered.length} von {entities.length} Einträgen
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Typ</TableHead>
                  <TableHead>Land</TableHead>
                  <TableHead>Aufsicht</TableHead>
                  <TableHead>Lizenzen</TableHead>
                  <TableHead>LEI</TableHead>
                  <TableHead className="text-right">Score</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                      Lade Daten…
                    </TableCell>
                  </TableRow>
                )}
                {!isLoading && filtered.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="py-12 text-center text-muted-foreground">
                      Keine Einträge entsprechen den Filtern.
                    </TableCell>
                  </TableRow>
                )}
                {filtered.map((e) => {
                  const s = scoreLabel(e.audit_score);
                  return (
                    <TableRow
                      key={e.id}
                      onClick={() => setSelected(e)}
                      className="cursor-pointer hover:bg-muted/50"
                    >
                      <TableCell className="font-medium">{e.name}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {ENTITY_TYPE_LABEL[e.type]}
                      </TableCell>
                      <TableCell className="text-sm">{e.country}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {e.regulator ?? "—"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {e.license_types.slice(0, 2).map((l) => (
                            <Badge key={l} variant="outline" className="text-[10px]">
                              {l}
                            </Badge>
                          ))}
                          {e.license_types.length > 2 && (
                            <Badge variant="outline" className="text-[10px]">
                              +{e.license_types.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="font-mono text-xs">
                        {e.lei ? e.lei.slice(0, 8) + "…" : "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <span className="font-bold tabular-nums">{e.audit_score}</span>
                        <Badge
                          variant={
                            s.tone === "green"
                              ? "default"
                              : s.tone === "amber"
                                ? "secondary"
                                : "destructive"
                          }
                          className="ml-2 text-[10px]"
                        >
                          {s.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {STATUS_LABEL[e.status]}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <footer className="pb-8 text-center text-xs text-muted-foreground">
          Audit-Score: Lizenz 40 · ISO 30 · NIS-2 20 · LEI 10. Keine privaten Kontaktdaten. DSGVO-konform.
        </footer>
      </main>

      <EntityDetail entity={selected} open={!!selected} onOpenChange={(o) => !o && setSelected(null)} />
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  accent?: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {icon}
          {label}
        </div>
        <div className={`mt-2 text-3xl font-bold tabular-nums ${accent ? "text-primary" : ""}`}>
          {value}
        </div>
      </CardContent>
    </Card>
  );
}

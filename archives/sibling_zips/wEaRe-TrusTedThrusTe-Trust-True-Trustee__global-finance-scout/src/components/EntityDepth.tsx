import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";

type License = {
  id: string;
  license_type: string;
  license_number: string | null;
  issuing_authority: string;
  jurisdiction: string | null;
  issued_at: string | null;
  expires_at: string | null;
  status: string;
  source_url: string | null;
};

type IsoCert = {
  id: string;
  standard: string;
  certificate_id: string | null;
  issuer: string | null;
  scope: string | null;
  expires_at: string | null;
  source_url: string | null;
};

type Subsidiary = {
  id: string;
  name: string;
  country: string | null;
  role: string | null;
  lei: string | null;
  website: string | null;
};

function isExpired(date: string | null) {
  if (!date) return false;
  return new Date(date) < new Date();
}

function expiringSoon(date: string | null) {
  if (!date) return false;
  const d = new Date(date).getTime();
  const now = Date.now();
  return d > now && d - now < 90 * 24 * 60 * 60 * 1000;
}

export function EntityDepth({ entityId }: { entityId: string }) {
  const { data } = useQuery({
    queryKey: ["entity-depth", entityId],
    queryFn: async () => {
      const [lic, iso, subs] = await Promise.all([
        supabase.from("licenses").select("*").eq("entity_id", entityId).order("expires_at"),
        supabase.from("iso_certificates").select("*").eq("entity_id", entityId),
        supabase.from("subsidiaries").select("*").eq("entity_id", entityId).order("name"),
      ]);
      return {
        licenses: (lic.data ?? []) as License[],
        iso: (iso.data ?? []) as IsoCert[],
        subsidiaries: (subs.data ?? []) as Subsidiary[],
      };
    },
  });

  const licenses = data?.licenses ?? [];
  const iso = data?.iso ?? [];
  const subs = data?.subsidiaries ?? [];

  if (licenses.length === 0 && iso.length === 0 && subs.length === 0) return null;

  return (
    <>
      {licenses.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Einzel-Lizenzen ({licenses.length})
          </h3>
          <div className="space-y-2">
            {licenses.map((l) => (
              <div key={l.id} className="rounded-md border p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">{l.license_type}</div>
                    <div className="text-xs text-muted-foreground">
                      {l.issuing_authority}
                      {l.jurisdiction ? ` · ${l.jurisdiction}` : ""}
                    </div>
                  </div>
                  {l.expires_at && (
                    <Badge
                      variant={
                        isExpired(l.expires_at)
                          ? "destructive"
                          : expiringSoon(l.expires_at)
                            ? "secondary"
                            : "outline"
                      }
                      className="text-[10px]"
                    >
                      {isExpired(l.expires_at) ? "Abgelaufen" : `→ ${l.expires_at}`}
                    </Badge>
                  )}
                </div>
                {l.license_number && (
                  <div className="mt-1 font-mono text-xs">Nr. {l.license_number}</div>
                )}
                {l.source_url && (
                  <a
                    href={l.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-xs text-primary underline"
                  >
                    Quelle
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {iso.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            ISO-Zertifikate ({iso.length})
          </h3>
          <div className="space-y-2">
            {iso.map((c) => (
              <div key={c.id} className="rounded-md border p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-medium">ISO {c.standard}</div>
                    {c.issuer && <div className="text-xs text-muted-foreground">{c.issuer}</div>}
                    {c.scope && <div className="text-xs">{c.scope}</div>}
                  </div>
                  {c.expires_at && (
                    <Badge
                      variant={
                        isExpired(c.expires_at)
                          ? "destructive"
                          : expiringSoon(c.expires_at)
                            ? "secondary"
                            : "outline"
                      }
                      className="text-[10px]"
                    >
                      {isExpired(c.expires_at) ? "Abgelaufen" : `→ ${c.expires_at}`}
                    </Badge>
                  )}
                </div>
                {c.certificate_id && (
                  <div className="mt-1 font-mono text-xs">{c.certificate_id}</div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {subs.length > 0 && (
        <section className="space-y-2">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
            Tochtergesellschaften ({subs.length})
          </h3>
          <ul className="space-y-1 text-sm">
            {subs.map((s) => (
              <li key={s.id} className="flex justify-between gap-2 border-b py-1 last:border-0">
                <span>
                  <span className="font-medium">{s.name}</span>
                  {s.country ? <span className="text-muted-foreground"> · {s.country}</span> : null}
                </span>
                {s.role && <span className="text-xs text-muted-foreground">{s.role}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

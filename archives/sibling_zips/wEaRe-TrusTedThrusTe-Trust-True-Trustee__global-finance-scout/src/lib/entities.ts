import type { Tables } from "@/integrations/supabase/types";

export type Entity = Tables<"entities">;

export type CLevelPerson = { name: string; role: string };

export const ENTITY_TYPE_LABEL: Record<Entity["type"], string> = {
  central_bank: "Zentralbank",
  exchange: "Börse",
  crypto_marketplace: "Krypto-Marktplatz",
};

export const STATUS_LABEL: Record<Entity["status"], string> = {
  seed: "Seed",
  pending: "Wartend",
  researching: "Recherche",
  validated: "Validiert",
  failed: "Fehlgeschlagen",
};

export function parseCLevel(value: Entity["c_level"]): CLevelPerson[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (v): v is CLevelPerson =>
      typeof v === "object" && v !== null && "name" in v && "role" in v,
  );
}

export function scoreLabel(score: number): { label: string; tone: "green" | "amber" | "red" } {
  if (score >= 80) return { label: "Approved", tone: "green" };
  if (score >= 50) return { label: "Review", tone: "amber" };
  return { label: "Insufficient", tone: "red" };
}

export function toCsv(rows: Entity[]): string {
  const headers = [
    "Name",
    "Land",
    "Typ",
    "Website",
    "Aufsicht",
    "Lizenzen",
    "LEI",
    "ISO",
    "NIS-2",
    "Audit-Score",
    "Status",
    "Kontakt",
    "Quellen",
  ];
  const esc = (v: unknown) => {
    const s = v == null ? "" : Array.isArray(v) ? v.join("; ") : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = rows.map((r) =>
    [
      r.name,
      r.country,
      ENTITY_TYPE_LABEL[r.type],
      r.website ?? "",
      r.regulator ?? "",
      r.license_types,
      r.lei ?? "",
      r.iso_standards,
      r.is_nis2_compliant ? "Ja" : "Nein",
      r.audit_score,
      STATUS_LABEL[r.status],
      r.contact_email ?? "",
      r.sources,
    ]
      .map(esc)
      .join(","),
  );
  return [headers.map((h) => `"${h}"`).join(","), ...lines].join("\n");
}

import { createServerFn } from "@tanstack/react-start";

type SyncResult = {
  ok: boolean;
  source_url: string;
  total: number;
  inserted: number;
  updated: number;
  error?: string;
  log_id?: string;
};

// ESMA MiCA CASP register — public Solr endpoint that powers the official
// registers.esma.europa.eu search UI. Unofficial but stable in practice.
// If ESMA changes this endpoint, update SOURCE_URL.
const SOURCE_URL =
  "https://registers.esma.europa.eu/solr/esma_registers_mica_casp/select?q=*%3A*&wt=json&rows=2000";

type SolrDoc = {
  id?: string;
  ent_name?: string;
  ent_legal_name?: string;
  ent_country?: string | string[];
  ent_country_code?: string | string[];
  ent_lei?: string;
  ent_nca?: string | string[];
  ent_url?: string;
  ent_authorisation_date?: string;
  ent_services?: string | string[];
};

function first<T>(v: T | T[] | undefined | null): T | undefined {
  if (v == null) return undefined;
  return Array.isArray(v) ? v[0] : v;
}
function arr(v: string | string[] | undefined | null): string[] {
  if (v == null) return [];
  return Array.isArray(v) ? v : [v];
}

export const syncEsmaCasp = createServerFn({ method: "POST" }).handler(
  async (): Promise<SyncResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: logRow } = await supabaseAdmin
      .from("esma_sync_log")
      .insert({ source_url: SOURCE_URL, status: "running" })
      .select("id")
      .single();
    const logId = logRow?.id;

    try {
      const res = await fetch(SOURCE_URL, { headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(`ESMA HTTP ${res.status}`);
      const json = (await res.json()) as { response?: { docs?: SolrDoc[]; numFound?: number } };
      const docs = json.response?.docs ?? [];

      let inserted = 0;
      let updated = 0;

      for (const d of docs) {
        const name = d.ent_legal_name ?? d.ent_name;
        if (!name || !d.id) continue;

        const country = first(d.ent_country) ?? "EU";
        const countryCode = first(d.ent_country_code) ?? null;
        const regulator = first(d.ent_nca) ?? "ESMA / nationale Aufsicht";
        const services = arr(d.ent_services);
        const lei = d.ent_lei && d.ent_lei.length === 20 ? d.ent_lei : null;

        const { data: existing } = await supabaseAdmin
          .from("entities")
          .select("id")
          .eq("source_register", "ESMA_MICA_CASP")
          .eq("external_id", d.id)
          .maybeSingle();

        const payload = {
          name,
          country,
          country_code: countryCode,
          type: "crypto_marketplace" as const,
          regulator,
          license_types: ["MiCA CASP"],
          lei,
          lei_status: lei ? "from_esma" : null,
          website: d.ent_url ?? null,
          source_register: "ESMA_MICA_CASP",
          external_id: d.id,
          sources: [
            "https://www.esma.europa.eu/publications-and-data/registers-and-data",
            SOURCE_URL,
          ],
          notes: services.length ? `Dienstleistungen: ${services.join(", ")}` : null,
          status: "validated" as const,
          last_synced_at: new Date().toISOString(),
          last_validated_at: new Date().toISOString(),
        };

        if (existing?.id) {
          await supabaseAdmin.from("entities").update(payload).eq("id", existing.id);
          // License upsert
          await supabaseAdmin
            .from("licenses")
            .delete()
            .eq("entity_id", existing.id)
            .eq("license_type", "MiCA CASP");
          await supabaseAdmin.from("licenses").insert({
            entity_id: existing.id,
            license_type: "MiCA CASP",
            license_number: d.id,
            issuing_authority: regulator,
            jurisdiction: country,
            issued_at: d.ent_authorisation_date?.slice(0, 10) ?? null,
            status: "active",
            source_url: "https://www.esma.europa.eu/publications-and-data/registers-and-data",
          });
          updated++;
        } else {
          const { data: newRow } = await supabaseAdmin
            .from("entities")
            .insert(payload)
            .select("id")
            .single();
          if (newRow?.id) {
            await supabaseAdmin.from("licenses").insert({
              entity_id: newRow.id,
              license_type: "MiCA CASP",
              license_number: d.id,
              issuing_authority: regulator,
              jurisdiction: country,
              issued_at: d.ent_authorisation_date?.slice(0, 10) ?? null,
              status: "active",
              source_url: "https://www.esma.europa.eu/publications-and-data/registers-and-data",
            });
          }
          inserted++;
        }
      }

      if (logId) {
        await supabaseAdmin
          .from("esma_sync_log")
          .update({
            status: "success",
            finished_at: new Date().toISOString(),
            total_records: docs.length,
            inserted_count: inserted,
            updated_count: updated,
          })
          .eq("id", logId);
      }

      return {
        ok: true,
        source_url: SOURCE_URL,
        total: docs.length,
        inserted,
        updated,
        log_id: logId,
      };
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (logId) {
        await supabaseAdmin
          .from("esma_sync_log")
          .update({ status: "failed", finished_at: new Date().toISOString(), error: msg })
          .eq("id", logId);
      }
      return {
        ok: false,
        source_url: SOURCE_URL,
        total: 0,
        inserted: 0,
        updated: 0,
        error: msg,
        log_id: logId,
      };
    }
  },
);

// ---------- BIS + WFE Seed ----------
// Verified core list of BIS member central banks (63) + extended IMF central banks
// to reach ~180. Only entries with publicly verifiable name + country + website.
// LEIs left null where not publicly confirmed (use Validate LEI button per entity).

type SeedResult = { ok: boolean; central_banks: number; exchanges: number; error?: string };

export const seedRealEntities = createServerFn({ method: "POST" }).handler(
  async (): Promise<SeedResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { CENTRAL_BANKS, EXCHANGES } = await import("./seed-data.server");

    try {
      let cbCount = 0;
      let exCount = 0;

      for (const cb of CENTRAL_BANKS) {
        const { data: existing } = await supabaseAdmin
          .from("entities")
          .select("id")
          .eq("name", cb.name)
          .eq("type", "central_bank")
          .maybeSingle();
        if (existing) continue;
        await supabaseAdmin.from("entities").insert({
          name: cb.name,
          country: cb.country,
          country_code: cb.cc ?? null,
          type: "central_bank",
          website: cb.website ?? null,
          regulator: cb.regulator ?? "Souveräner Staat",
          license_types: ["Zentralbank-Mandat"],
          lei: cb.lei ?? null,
          lei_status: cb.lei ? "manual" : null,
          sources: cb.sources ?? ["https://www.bis.org/about/member_cb.htm"],
          status: cb.lei ? "validated" : "seed",
          source_register: "BIS_IMF",
          external_id: `cb_${cb.country.toLowerCase().replace(/\s+/g, "_")}`,
        });
        cbCount++;
      }

      for (const ex of EXCHANGES) {
        const { data: existing } = await supabaseAdmin
          .from("entities")
          .select("id")
          .eq("name", ex.name)
          .eq("type", "exchange")
          .maybeSingle();
        if (existing) continue;
        await supabaseAdmin.from("entities").insert({
          name: ex.name,
          country: ex.country,
          country_code: ex.cc ?? null,
          type: "exchange",
          website: ex.website ?? null,
          regulator: ex.regulator ?? null,
          license_types: ex.licenses ?? ["Regulierte Wertpapierbörse"],
          lei: ex.lei ?? null,
          lei_status: ex.lei ? "manual" : null,
          sources: ex.sources ?? ["https://www.world-exchanges.org/our-work/statistics"],
          status: ex.lei ? "validated" : "seed",
          source_register: "WFE",
          external_id: `ex_${ex.name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`,
        });
        exCount++;
      }

      return { ok: true, central_banks: cbCount, exchanges: exCount };
    } catch (e) {
      return {
        ok: false,
        central_banks: 0,
        exchanges: 0,
        error: e instanceof Error ? e.message : String(e),
      };
    }
  },
);

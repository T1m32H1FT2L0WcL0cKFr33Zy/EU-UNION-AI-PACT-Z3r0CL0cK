import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

type GleifResult = {
  valid: boolean;
  status?: string;
  legalName?: string;
  jurisdiction?: string;
};

export const validateLei = createServerFn({ method: "POST" })
  .inputValidator((input) => z.object({ lei: z.string().length(20) }).parse(input))
  .handler(async ({ data }): Promise<GleifResult> => {
    try {
      const res = await fetch(`https://api.gleif.org/api/v1/lei-records/${data.lei}`, {
        headers: { Accept: "application/vnd.api+json" },
      });
      if (!res.ok) return { valid: false };
      const json = (await res.json()) as {
        data?: {
          attributes?: {
            registration?: { status?: string };
            entity?: { legalName?: { name?: string }; jurisdiction?: string };
          };
        };
      };
      const attrs = json.data?.attributes;
      return {
        valid: true,
        status: attrs?.registration?.status,
        legalName: attrs?.entity?.legalName?.name,
        jurisdiction: attrs?.entity?.jurisdiction,
      };
    } catch {
      return { valid: false };
    }
  });

type ResearchResult = {
  summary: string;
  suggestedFields: {
    regulator?: string;
    license_types?: string[];
    iso_standards?: string[];
    contact_email?: string;
    c_level?: Array<{ name: string; role: string }>;
    settlement_partners?: string[];
    sources?: string[];
  };
  warnings: string[];
};

export const researchEntity = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z
      .object({
        name: z.string().min(2),
        country: z.string().min(2),
        type: z.enum(["central_bank", "exchange", "crypto_marketplace"]),
        website: z.string().optional(),
      })
      .parse(input),
  )
  .handler(async ({ data }): Promise<ResearchResult> => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return {
        summary: "Lovable AI Gateway nicht konfiguriert.",
        suggestedFields: {},
        warnings: ["LOVABLE_API_KEY fehlt"],
      };
    }

    const prompt = `Du bist ein Compliance-Researcher. Recherchiere die folgende Finanzinstitution ausschließlich anhand öffentlich verfügbarer, verifizierbarer Informationen.

Name: ${data.name}
Land: ${data.country}
Typ: ${data.type}
Website: ${data.website ?? "unbekannt"}

WICHTIG:
- Gib NUR Fakten zurück, die sich aus offiziellen Quellen (Aufsichtsbehörde, offizielle Website, BIS/ESMA/BaFin-Register, GLEIF) belegen lassen.
- Sammle KEINE privaten E-Mail-Adressen. Nur allgemeine Postfächer (info@, compliance@) sind erlaubt.
- Wenn ein Feld unsicher ist, lasse es weg.
- Liste in "sources" die URLs, aus denen die Informationen stammen.
- Liste in "warnings" alle Punkte, bei denen du dir nicht sicher bist.`;

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [{ role: "user", content: prompt }],
        tools: [
          {
            type: "function",
            function: {
              name: "submit_research",
              description: "Strukturierte Recherche-Ergebnisse",
              parameters: {
                type: "object",
                properties: {
                  summary: { type: "string" },
                  suggestedFields: {
                    type: "object",
                    properties: {
                      regulator: { type: "string" },
                      license_types: { type: "array", items: { type: "string" } },
                      iso_standards: { type: "array", items: { type: "string" } },
                      contact_email: { type: "string" },
                      c_level: {
                        type: "array",
                        items: {
                          type: "object",
                          properties: {
                            name: { type: "string" },
                            role: { type: "string" },
                          },
                          required: ["name", "role"],
                        },
                      },
                      settlement_partners: { type: "array", items: { type: "string" } },
                      sources: { type: "array", items: { type: "string" } },
                    },
                  },
                  warnings: { type: "array", items: { type: "string" } },
                },
                required: ["summary", "suggestedFields", "warnings"],
              },
            },
          },
        ],
        tool_choice: { type: "function", function: { name: "submit_research" } },
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      return {
        summary: `AI Gateway Fehler ${res.status}`,
        suggestedFields: {},
        warnings: [text.slice(0, 200)],
      };
    }

    const json = (await res.json()) as {
      choices?: Array<{
        message?: {
          tool_calls?: Array<{ function?: { arguments?: string } }>;
        };
      }>;
    };
    const args = json.choices?.[0]?.message?.tool_calls?.[0]?.function?.arguments;
    if (!args) {
      return {
        summary: "Keine strukturierte Antwort vom Modell.",
        suggestedFields: {},
        warnings: [],
      };
    }
    try {
      return JSON.parse(args) as ResearchResult;
    } catch {
      return {
        summary: "Antwort konnte nicht geparst werden.",
        suggestedFields: {},
        warnings: [],
      };
    }
  });

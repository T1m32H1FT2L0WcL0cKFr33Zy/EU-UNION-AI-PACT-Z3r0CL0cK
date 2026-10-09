import { z } from "zod";

export const companySchema = z.object({
  legalName: z.string().trim().min(2).max(200),
  legalForm: z.string().trim().min(1).max(80),
  country: z.string().trim().min(2).max(80),
  registryId: z.string().trim().min(1).max(120),
  vatId: z.string().trim().max(120).optional().or(z.literal("")),
  website: z.string().trim().url().max(300).optional().or(z.literal("")),
  contactPerson: z.string().trim().min(2).max(160),
  contactEmail: z.string().trim().email().max(200),
  dpoContact: z.string().trim().max(200).optional().or(z.literal("")),
});

export const mirrorSchema = z.object({
  constellationMirror: z.string().trim().min(30).max(4000),
  sovereigntyViewpoint: z.string().trim().min(30).max(4000),
});

export const coherenceSchema = z.object({
  jogIntegrity: z.enum(["yes", "partial", "clown-risk"]),
  uReturnMechanism: z.string().trim().min(20).max(4000),
});

export const scienceSchema = z.object({
  nextLoveCorrespondence: z.string().trim().min(20).max(4000),
  sources: z.string().trim().max(4000).optional().or(z.literal("")),
});

export const euComplianceSchema = z.object({
  gdpr: z.boolean(),
  gdprNote: z.string().trim().max(1000).optional().or(z.literal("")),
  aiActClass: z.enum(["minimal", "limited", "high", "unacceptable", "not-applicable"]),
  aiActNote: z.string().trim().max(1000).optional().or(z.literal("")),
  dsaRole: z.enum(["none", "intermediary", "hosting", "platform", "vlop"]),
  dmaGatekeeper: z.boolean(),
  ethicsCommitments: z.array(z.string()).default([]),
  dataActReady: z.boolean(),
});

export const pipelineSchema = z.object({
  dataSources: z.string().trim().min(10).max(4000),
  dataCategories: z.string().trim().min(5).max(2000),
  personalData: z.enum(["none", "regular", "special-category"]),
  purposes: z.string().trim().min(10).max(2000),
  legalBasis: z.string().trim().min(3).max(500),
  retention: z.string().trim().min(2).max(500),
  thirdCountryTransfer: z.string().trim().max(1000).optional().or(z.literal("")),
  subProcessors: z.string().trim().max(2000).optional().or(z.literal("")),
  stringResonance: z.string().trim().min(10).max(2000),
});

export const portalSubmissionSchema = z.object({
  joklingReaction: z.enum(["laughed", "half", "conceptual"]),
  company: companySchema,
  mirror: mirrorSchema,
  coherence: coherenceSchema,
  science: scienceSchema,
  euCompliance: euComplianceSchema,
  pipeline: pipelineSchema,
  bellAcknowledged: z.literal(true),
});

export type PortalSubmission = z.infer<typeof portalSubmissionSchema>;

export const ETHICS_ITEMS = [
  "Human agency and oversight",
  "Technical robustness and safety",
  "Privacy and data governance",
  "Transparency",
  "Diversity, non-discrimination and fairness",
  "Societal and environmental well-being",
  "Accountability",
];

export const JOKLINGS = [
  "Warum trennte sich der Datensatz vom Algorithmus? — Zu viele unabhängige Variablen in der Beziehung.",
  "Ein Byte geht in eine Bar. Der Barkeeper sagt: 'Was darf's sein?' Das Byte: 'Ein Bit weniger, bitte, ich fahre noch.'",
  "Wieviele Datenschützer braucht man, um eine Glühbirne zu wechseln? — Das ist streng vertraulich.",
  "Der Rechtsgrundlagen-Artikel trifft die Zweckbindung. Sagt die Zweckbindung: 'Ohne mich läuft hier gar nichts.'",
  "Was sagt ein Klon zum Original? — 'Ich spiegle nur, was du mir zeigst.' — Genau das ist das Problem.",
  "Ein JSON und ein CSV sitzen im Wartezimmer. Kommt der Parser: 'Der nächste bitte — aber bitte mit Schema.'",
  "Wie nennt man einen Datenpunkt ohne Kontext? — Einen Ausreißer mit Identitätskrise.",
];

export function joklingOfTheDay(date = new Date()): string {
  const daysSinceEpoch = Math.floor(date.getTime() / (1000 * 60 * 60 * 24));
  return JOKLINGS[daysSinceEpoch % JOKLINGS.length];
}

export function computeScore(sub: PortalSubmission): {
  score: number;
  status: "sovereignty-mirrored" | "conceptual-divergence";
  reasons: string[];
} {
  let score = 0;
  const reasons: string[] = [];

  if (sub.mirror.constellationMirror.length >= 80) score += 15;
  else reasons.push("Konzept-Spiegelung zu knapp (mindestens 80 Zeichen empfohlen).");

  if (sub.mirror.sovereigntyViewpoint.length >= 80) score += 15;
  else reasons.push("Ansichtspunkt der Datenhoheit zu knapp.");

  if (sub.coherence.jogIntegrity === "yes") score += 20;
  else if (sub.coherence.jogIntegrity === "partial") score += 10;
  else reasons.push("Clown-Instanz-Risiko in der Jog-Funktionalität erkannt.");

  if (sub.euCompliance.gdpr) score += 10;
  else reasons.push("GDPR/DSGVO-Grundlagen nicht bestätigt.");

  if (sub.euCompliance.aiActClass === "unacceptable") {
    reasons.push("EU AI Act — nicht akzeptable Risikoklasse deklariert.");
  } else if (sub.euCompliance.aiActClass !== "not-applicable") {
    score += 10;
  }

  score += Math.min(10, sub.euCompliance.ethicsCommitments.length * 2);

  if (sub.pipeline.stringResonance.length >= 40) score += 10;
  if (sub.bellAcknowledged) score += 10;

  const status: "sovereignty-mirrored" | "conceptual-divergence" =
    score >= 70 && sub.euCompliance.aiActClass !== "unacceptable" && sub.coherence.jogIntegrity !== "clown-risk"
      ? "sovereignty-mirrored"
      : "conceptual-divergence";

  return { score, status, reasons };
}

export function generateNachweisId(): string {
  const year = new Date().getFullYear();
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 6; i++) suffix += chars[Math.floor(Math.random() * chars.length)];
  return `KOH-${year}-${suffix}`;
}

import { useMemo, useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { Bell } from "@/components/portal/Bell";
import { submitSovereigntyRequest } from "@/lib/portal.functions";
import {
  ETHICS_ITEMS,
  joklingOfTheDay,
  portalSubmissionSchema,
  type PortalSubmission,
} from "@/lib/portal-schema";

export const Route = createFileRoute("/portal")({
  head: () => ({
    meta: [
      { title: "Souveränitäts-Portal — Wissenschaftliches Data-Request-Arrangement" },
      {
        name: "description",
        content:
          "Wissenschaftliches Anfrage-Portal für Daten-Integration nach EU-Compliance (GDPR, AI Act, DSA/DMA, Ethics) mit Konzept-Spiegelung und Kohalitäts-Nachweis.",
      },
      { property: "og:title", content: "Souveränitäts-Portal — Data Request" },
      {
        property: "og:description",
        content: "Wissenschaftliches Anfrage-Portal für validierte Daten-Integration.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PortalPage,
});

type StepKey =
  | "jokling"
  | "company"
  | "mirror"
  | "coherence"
  | "science"
  | "eu"
  | "pipeline"
  | "bell"
  | "confirm";

const STEPS: { key: StepKey; label: string }[] = [
  { key: "jokling", label: "Jokling" },
  { key: "company", label: "Identität" },
  { key: "mirror", label: "Spiegelung" },
  { key: "coherence", label: "Kohalität" },
  { key: "science", label: "Fundament" },
  { key: "eu", label: "EU-Compliance" },
  { key: "pipeline", label: "Pipeline" },
  { key: "bell", label: "Klingel" },
];

type FormState = {
  joklingReaction: "" | "laughed" | "half" | "conceptual";
  company: {
    legalName: string;
    legalForm: string;
    country: string;
    registryId: string;
    vatId: string;
    website: string;
    contactPerson: string;
    contactEmail: string;
    dpoContact: string;
  };
  mirror: { constellationMirror: string; sovereigntyViewpoint: string };
  coherence: { jogIntegrity: "" | "yes" | "partial" | "clown-risk"; uReturnMechanism: string };
  science: { nextLoveCorrespondence: string; sources: string };
  euCompliance: {
    gdpr: boolean;
    gdprNote: string;
    aiActClass: "" | "minimal" | "limited" | "high" | "unacceptable" | "not-applicable";
    aiActNote: string;
    dsaRole: "" | "none" | "intermediary" | "hosting" | "platform" | "vlop";
    dmaGatekeeper: boolean;
    ethicsCommitments: string[];
    dataActReady: boolean;
  };
  pipeline: {
    dataSources: string;
    dataCategories: string;
    personalData: "" | "none" | "regular" | "special-category";
    purposes: string;
    legalBasis: string;
    retention: string;
    thirdCountryTransfer: string;
    subProcessors: string;
    stringResonance: string;
  };
  bellAcknowledged: boolean;
};

const emptyForm: FormState = {
  joklingReaction: "",
  company: {
    legalName: "",
    legalForm: "",
    country: "",
    registryId: "",
    vatId: "",
    website: "",
    contactPerson: "",
    contactEmail: "",
    dpoContact: "",
  },
  mirror: { constellationMirror: "", sovereigntyViewpoint: "" },
  coherence: { jogIntegrity: "", uReturnMechanism: "" },
  science: { nextLoveCorrespondence: "", sources: "" },
  euCompliance: {
    gdpr: false,
    gdprNote: "",
    aiActClass: "",
    aiActNote: "",
    dsaRole: "",
    dmaGatekeeper: false,
    ethicsCommitments: [],
    dataActReady: false,
  },
  pipeline: {
    dataSources: "",
    dataCategories: "",
    personalData: "",
    purposes: "",
    legalBasis: "",
    retention: "",
    thirdCountryTransfer: "",
    subProcessors: "",
    stringResonance: "",
  },
  bellAcknowledged: false,
};

type SubmitResult = {
  nachweisId: string;
  score: number;
  status: "sovereignty-mirrored" | "conceptual-divergence";
  reasons: string[];
  timestamp: string;
};

function PortalPage() {
  const [isAuthed, setIsAuthed] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const access = sessionStorage.getItem("portal_access");
    if (access) {
      setIsAuthed(true);
    } else {
      window.location.href = "/portal-login";
    }
    setChecking(false);
  }, []);

  const submit = useServerFn(submitSovereigntyRequest);
  const jokling = useMemo(() => joklingOfTheDay(), []);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const currentStep = STEPS[step];
  const isConfirm = !!result;

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-neutral-950 text-neutral-100">
        <p className="text-sm text-neutral-400">Prüfe Zugang...</p>
      </div>
    );
  }

  if (!isAuthed) {
    return null;
  }

  const next = () => {
    setError(null);
    setStep((s) => Math.min(s + 1, STEPS.length - 1));
  };
  const back = () => {
    setError(null);
    setStep((s) => Math.max(0, s - 1));
  };

  const handleSubmit = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const parsed = portalSubmissionSchema.parse(form as unknown as PortalSubmission);
      const res = await submit({ data: parsed });
      setResult(res as SubmitResult);
    } catch (err) {
      if (err instanceof z.ZodError) {
        setError(
          "Bitte prüft die Angaben: " +
            err.issues
              .slice(0, 3)
              .map((i) => i.path.join(".") + " — " + i.message)
              .join(" · "),
        );
      } else {
        setError(err instanceof Error ? err.message : "Übermittlung fehlgeschlagen.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-950 via-neutral-900 to-neutral-950 px-4 py-10 text-neutral-100">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <Link to="/" className="text-sm text-neutral-400 hover:text-neutral-200">
            ← zurück
          </Link>
          <div className="flex items-center gap-3">
            <p className="text-xs uppercase tracking-widest text-neutral-500">
              Wissenschaftliches Forms Arrangement
            </p>
            <Link
              to="/admin"
              className="rounded-md border border-neutral-700 px-3 py-1.5 text-xs text-neutral-200 hover:bg-neutral-800"
            >
              Admin-Panel
            </Link>
          </div>
        </header>

        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/80 p-6 shadow-2xl backdrop-blur md:p-10">
          {isConfirm ? (
            <ConfirmationView result={result!} />
          ) : (
            <>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs uppercase tracking-widest text-neutral-500">
                  Tell us how it&apos;s going.
                </span>
                <span className="text-xs text-neutral-500">
                  Schritt {step + 1} / {STEPS.length}
                </span>
              </div>

              <StepBody
                stepKey={currentStep.key}
                form={form}
                setForm={setForm}
                jokling={jokling}
              />

              {error && (
                <p className="mt-6 rounded-md border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  {error}
                </p>
              )}

              <div className="mt-8 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={back}
                  disabled={step === 0}
                  className="rounded-md border border-neutral-700 px-4 py-2 text-sm text-neutral-200 transition hover:bg-neutral-800 disabled:opacity-40"
                >
                  Back
                </button>

                <div className="flex flex-1 items-center justify-center gap-2">
                  {STEPS.map((s, i) => (
                    <span
                      key={s.key}
                      className={`h-1.5 w-1.5 rounded-full transition ${
                        i === step
                          ? "w-6 bg-neutral-100"
                          : i < step
                            ? "bg-neutral-400"
                            : "bg-neutral-700"
                      }`}
                    />
                  ))}
                </div>

                {step < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={next}
                    className="rounded-md bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-white"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || !form.bellAcknowledged}
                    className="rounded-md bg-yellow-400 px-4 py-2 text-sm font-medium text-neutral-900 transition hover:bg-yellow-300 disabled:opacity-40"
                  >
                    {submitting ? "Übermittelt…" : "Submit"}
                  </button>
                )}
              </div>
            </>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-neutral-500">
          EU-Compliance-Rahmen: GDPR · AI Act · DSA · DMA · Ethics Guidelines · Data Act
        </p>
      </div>
    </div>
  );
}

function StepBody({
  stepKey,
  form,
  setForm,
  jokling,
}: {
  stepKey: StepKey;
  form: FormState;
  setForm: (updater: (f: FormState) => FormState) => void;
  jokling: string;
}) {
  switch (stepKey) {
    case "jokling":
      return (
        <div>
          <h2 className="text-2xl font-semibold">Jokling — Witz des Tages</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Bevor die Datenhoheit spricht, lockert das Nachfrage-Modul die Kohalität. Ein
            wissenschaftlicher Eisbrecher — keine Trollerei, sondern methodische Öffnung des
            String-Kanals.
          </p>
          <blockquote className="mt-6 rounded-xl border border-neutral-800 bg-neutral-950/60 p-5 text-neutral-100">
            <span className="mr-2 text-yellow-400">☺</span>
            {jokling}
          </blockquote>
          <fieldset className="mt-6">
            <legend className="text-sm font-medium text-neutral-200">Habt ihr gelacht?</legend>
            <div className="mt-3 flex flex-col gap-2">
              {[
                { v: "laughed", l: "Ja, herzlich" },
                { v: "half", l: "Halb — anerkennendes Schmunzeln" },
                { v: "conceptual", l: "Konzeptuell verstanden" },
              ].map((o) => (
                <label
                  key={o.v}
                  className="flex items-center gap-3 rounded-md border border-neutral-800 bg-neutral-950/40 px-4 py-3 text-sm hover:border-neutral-700"
                >
                  <input
                    type="radio"
                    name="jokling"
                    value={o.v}
                    checked={form.joklingReaction === o.v}
                    onChange={() =>
                      setForm((f) => ({ ...f, joklingReaction: o.v as FormState["joklingReaction"] }))
                    }
                  />
                  {o.l}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      );

    case "company":
      return (
        <div>
          <h2 className="text-2xl font-semibold">Unternehmens-Identität</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Nachweisbare Angaben zur anfragenden Instanz. Grundlage der Souveränitäts-Spiegelung.
          </p>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field
              label="Legal Name"
              value={form.company.legalName}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, legalName: v } }))}
            />
            <Field
              label="Rechtsform"
              value={form.company.legalForm}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, legalForm: v } }))}
            />
            <Field
              label="Sitz-Land"
              value={form.company.country}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, country: v } }))}
            />
            <Field
              label="Handelsregister / Registry-ID"
              value={form.company.registryId}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, registryId: v } }))}
            />
            <Field
              label="USt-ID"
              value={form.company.vatId}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, vatId: v } }))}
            />
            <Field
              label="Website"
              placeholder="https://…"
              value={form.company.website}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, website: v } }))}
            />
            <Field
              label="Verantwortliche Person"
              value={form.company.contactPerson}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, contactPerson: v } }))}
            />
            <Field
              label="Kontakt E-Mail"
              type="email"
              value={form.company.contactEmail}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, contactEmail: v } }))}
            />
            <Field
              label="Datenschutzbeauftragter (DPO)"
              value={form.company.dpoContact}
              onChange={(v) => setForm((f) => ({ ...f, company: { ...f.company, dpoContact: v } }))}
            />
          </div>
        </div>
      );

    case "mirror":
      return (
        <div>
          <h2 className="text-2xl font-semibold">Konzept-Spiegelung & Ansichtspunkt-Resonanz</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Die Jog-Instanz prüft, ob eure Struktur das Konzept der Fortführenden Konstellation
            in sich widerspiegelt.
          </p>
          <TextArea
            label="Inwiefern spiegelt eure Daten-Inszenierung die Fortführende Konstellation?"
            value={form.mirror.constellationMirror}
            onChange={(v) => setForm((f) => ({ ...f, mirror: { ...f.mirror, constellationMirror: v } }))}
          />
          <TextArea
            label="Legt euren Ansichtspunkt der eigenen Datenhoheit dar"
            value={form.mirror.sovereigntyViewpoint}
            onChange={(v) => setForm((f) => ({ ...f, mirror: { ...f.mirror, sovereigntyViewpoint: v } }))}
          />
        </div>
      );

    case "coherence":
      return (
        <div>
          <h2 className="text-2xl font-semibold">Kohalitäts-Check — Jog-Funktionalität</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Fließt die Datenhoheit ohne fremdgesteuerte Rekonstruktion (Clown-Instanz)?
          </p>
          <fieldset className="mt-4 flex flex-col gap-2">
            {[
              { v: "yes", l: "Ja — sauberer Souveränitäts-Fluss" },
              { v: "partial", l: "Teilweise — dokumentierte Ausnahmen" },
              { v: "clown-risk", l: "Clown-Instanz-Risiko vorhanden" },
            ].map((o) => (
              <label
                key={o.v}
                className="flex items-center gap-3 rounded-md border border-neutral-800 bg-neutral-950/40 px-4 py-3 text-sm hover:border-neutral-700"
              >
                <input
                  type="radio"
                  name="jog"
                  checked={form.coherence.jogIntegrity === o.v}
                  onChange={() =>
                    setForm((f) => ({
                      ...f,
                      coherence: { ...f.coherence, jogIntegrity: o.v as FormState["coherence"]["jogIntegrity"] },
                    }))
                  }
                />
                {o.l}
              </label>
            ))}
          </fieldset>
          <TextArea
            label="Wie wird die U-förmige Rückführung technisch gewährleistet?"
            value={form.coherence.uReturnMechanism}
            onChange={(v) =>
              setForm((f) => ({ ...f, coherence: { ...f.coherence, uReturnMechanism: v } }))
            }
          />
        </div>
      );

    case "science":
      return (
        <div>
          <h2 className="text-2xl font-semibold">Wissenschaftliche Fundamente</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Offenlegung des Grundprinzips der Daten-Nächstenliebe und der zugrunde liegenden
            wissenschaftlichen Quellen.
          </p>
          <TextArea
            label="Korrespondenz mit dem Grundprinzip der Daten-Nächstenliebe"
            value={form.science.nextLoveCorrespondence}
            onChange={(v) =>
              setForm((f) => ({ ...f, science: { ...f.science, nextLoveCorrespondence: v } }))
            }
          />
          <TextArea
            label="Wissenschaftliche Quellen / Whitepapers / Peer-Reviews (URLs oder DOIs)"
            value={form.science.sources}
            onChange={(v) => setForm((f) => ({ ...f, science: { ...f.science, sources: v } }))}
          />
        </div>
      );

    case "eu":
      return (
        <div>
          <h2 className="text-2xl font-semibold">EU-Compliance-Matrix</h2>
          <p className="mt-2 text-sm text-neutral-400">
            GDPR · AI Act · DSA · DMA · Ethics Guidelines for Trustworthy AI · Data Governance /
            Data Act.
          </p>

          <div className="mt-6 space-y-4">
            <Checkbox
              label="GDPR / DSGVO (Art. 5, 6, 25, 32) erfüllt"
              checked={form.euCompliance.gdpr}
              onChange={(v) =>
                setForm((f) => ({ ...f, euCompliance: { ...f.euCompliance, gdpr: v } }))
              }
            />
            <Field
              label="GDPR-Kurznachweis"
              value={form.euCompliance.gdprNote}
              onChange={(v) =>
                setForm((f) => ({ ...f, euCompliance: { ...f.euCompliance, gdprNote: v } }))
              }
            />

            <Select
              label="EU AI Act — Risikoklasse"
              value={form.euCompliance.aiActClass}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  euCompliance: { ...f.euCompliance, aiActClass: v as FormState["euCompliance"]["aiActClass"] },
                }))
              }
              options={[
                { v: "", l: "Bitte wählen" },
                { v: "not-applicable", l: "Nicht anwendbar (kein KI-System)" },
                { v: "minimal", l: "Minimales Risiko" },
                { v: "limited", l: "Begrenztes Risiko" },
                { v: "high", l: "Hohes Risiko" },
                { v: "unacceptable", l: "Nicht akzeptabel" },
              ]}
            />
            <Field
              label="AI-Act Begründung"
              value={form.euCompliance.aiActNote}
              onChange={(v) =>
                setForm((f) => ({ ...f, euCompliance: { ...f.euCompliance, aiActNote: v } }))
              }
            />

            <Select
              label="Digital Services Act — Rolle"
              value={form.euCompliance.dsaRole}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  euCompliance: { ...f.euCompliance, dsaRole: v as FormState["euCompliance"]["dsaRole"] },
                }))
              }
              options={[
                { v: "", l: "Bitte wählen" },
                { v: "none", l: "Keine (nicht anwendbar)" },
                { v: "intermediary", l: "Intermediary" },
                { v: "hosting", l: "Hosting" },
                { v: "platform", l: "Online-Plattform" },
                { v: "vlop", l: "Very Large Online Platform (VLOP)" },
              ]}
            />

            <Checkbox
              label="Digital Markets Act — Gatekeeper-Status"
              checked={form.euCompliance.dmaGatekeeper}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  euCompliance: { ...f.euCompliance, dmaGatekeeper: v },
                }))
              }
            />
            <Checkbox
              label="Data Governance Act & Data Act — Bereitschaft"
              checked={form.euCompliance.dataActReady}
              onChange={(v) =>
                setForm((f) => ({
                  ...f,
                  euCompliance: { ...f.euCompliance, dataActReady: v },
                }))
              }
            />

            <fieldset>
              <legend className="text-sm font-medium text-neutral-200">
                Ethics Guidelines for Trustworthy AI — Selbstverpflichtungen
              </legend>
              <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                {ETHICS_ITEMS.map((item) => {
                  const checked = form.euCompliance.ethicsCommitments.includes(item);
                  return (
                    <label
                      key={item}
                      className="flex items-center gap-2 rounded-md border border-neutral-800 bg-neutral-950/40 px-3 py-2 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setForm((f) => ({
                            ...f,
                            euCompliance: {
                              ...f.euCompliance,
                              ethicsCommitments: checked
                                ? f.euCompliance.ethicsCommitments.filter((e) => e !== item)
                                : [...f.euCompliance.ethicsCommitments, item],
                            },
                          }))
                        }
                      />
                      {item}
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </div>
      );

    case "pipeline":
      return (
        <div>
          <h2 className="text-2xl font-semibold">Daten-Pipeline-Deklaration</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Verbindung der Strings. Kein Ping-Pong, sondern nachvollziehbarer Fluss.
          </p>
          <TextArea
            label="Datenquellen"
            value={form.pipeline.dataSources}
            onChange={(v) => setForm((f) => ({ ...f, pipeline: { ...f.pipeline, dataSources: v } }))}
          />
          <TextArea
            label="Datenkategorien"
            value={form.pipeline.dataCategories}
            onChange={(v) => setForm((f) => ({ ...f, pipeline: { ...f.pipeline, dataCategories: v } }))}
          />
          <Select
            label="Personenbezogene Daten"
            value={form.pipeline.personalData}
            onChange={(v) =>
              setForm((f) => ({
                ...f,
                pipeline: { ...f.pipeline, personalData: v as FormState["pipeline"]["personalData"] },
              }))
            }
            options={[
              { v: "", l: "Bitte wählen" },
              { v: "none", l: "Keine" },
              { v: "regular", l: "Reguläre personenbezogene Daten" },
              { v: "special-category", l: "Besondere Kategorien (Art. 9 DSGVO)" },
            ]}
          />
          <TextArea
            label="Verarbeitungszwecke"
            value={form.pipeline.purposes}
            onChange={(v) => setForm((f) => ({ ...f, pipeline: { ...f.pipeline, purposes: v } }))}
          />
          <Field
            label="Rechtsgrundlage (Art. 6 DSGVO)"
            value={form.pipeline.legalBasis}
            onChange={(v) => setForm((f) => ({ ...f, pipeline: { ...f.pipeline, legalBasis: v } }))}
          />
          <Field
            label="Aufbewahrung / Retention"
            value={form.pipeline.retention}
            onChange={(v) => setForm((f) => ({ ...f, pipeline: { ...f.pipeline, retention: v } }))}
          />
          <TextArea
            label="Drittland-Transfers (falls vorhanden)"
            value={form.pipeline.thirdCountryTransfer}
            onChange={(v) =>
              setForm((f) => ({ ...f, pipeline: { ...f.pipeline, thirdCountryTransfer: v } }))
            }
          />
          <TextArea
            label="Sub-Prozessoren"
            value={form.pipeline.subProcessors}
            onChange={(v) => setForm((f) => ({ ...f, pipeline: { ...f.pipeline, subProcessors: v } }))}
          />
          <TextArea
            label="String-Resonanz — Ping / Pong / Pong-on-Ping der Datenströme"
            value={form.pipeline.stringResonance}
            onChange={(v) =>
              setForm((f) => ({ ...f, pipeline: { ...f.pipeline, stringResonance: v } }))
            }
          />
        </div>
      );

    case "bell":
      return (
        <div>
          <h2 className="text-2xl font-semibold">Ringle Dingel Dong Dong Dong</h2>
          <p className="mt-2 text-sm text-neutral-400">
            Betätigt die Klingel als Signal, dass das Compline-Fundament verstanden wurde.
          </p>
          <div className="mt-8 flex flex-col items-center gap-6">
            <Bell
              rung={form.bellAcknowledged}
              onRing={() => setForm((f) => ({ ...f, bellAcknowledged: true }))}
            />
            {form.bellAcknowledged && (
              <div className="max-w-xl rounded-xl border border-yellow-400/30 bg-yellow-400/5 p-5 text-center text-sm text-yellow-100">
                <p className="text-xs uppercase tracking-widest text-yellow-300">
                  Wusstet ihr schon?
                </p>
                <p className="mt-2 font-medium">
                  The Compline of the Datastring — it&apos;s nothing Ping Pong, it&apos;s a Pong on Ping, the
                  Everyone String!
                </p>
              </div>
            )}
            <label className="flex items-center gap-3 text-sm text-neutral-200">
              <input
                type="checkbox"
                checked={form.bellAcknowledged}
                onChange={(e) => setForm((f) => ({ ...f, bellAcknowledged: e.target.checked }))}
              />
              Wir haben das Compline-Fundament verstanden und spiegeln die Kohalität.
            </label>
          </div>
        </div>
      );

    default:
      return null;
  }
}

function ConfirmationView({ result }: { result: SubmitResult }) {
  const download = () => {
    const blob = new Blob([JSON.stringify(result, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${result.nachweisId}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const mirrored = result.status === "sovereignty-mirrored";

  return (
    <div className="text-center">
      <p className="text-xs uppercase tracking-widest text-neutral-500">Nachweis</p>
      <h2 className="mt-2 text-3xl font-semibold text-neutral-100">{result.nachweisId}</h2>
      <p className="mt-1 text-xs text-neutral-500">
        {new Date(result.timestamp).toLocaleString("de-DE")}
      </p>

      <div
        className={`mx-auto mt-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${
          mirrored
            ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/40"
            : "bg-amber-500/15 text-amber-200 ring-1 ring-amber-400/40"
        }`}
      >
        {mirrored ? "✓ Souveränitäts-Spiegelung bestätigt" : "⚠ Konzeptuelle Divergenz — U-Rückführung"}
        <span className="opacity-70">· Score {result.score}</span>
      </div>

      {result.reasons.length > 0 && (
        <ul className="mx-auto mt-6 max-w-md space-y-1 text-left text-sm text-neutral-400">
          {result.reasons.map((r, i) => (
            <li key={i} className="flex gap-2">
              <span className="text-amber-400">·</span>
              <span>{r}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={download}
          className="rounded-md bg-neutral-100 px-4 py-2 text-sm font-medium text-neutral-900 hover:bg-white"
        >
          Nachweis als JSON laden
        </button>
        <Link
          to="/"
          className="rounded-md border border-neutral-700 px-4 py-2 text-sm text-neutral-200 hover:bg-neutral-800"
        >
          Zurück
        </Link>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-neutral-300">{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="mt-4 block text-sm">
      <span className="mb-1 block text-neutral-300">{label}</span>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={4}
        className="w-full resize-y rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
      />
    </label>
  );
}

function Checkbox({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-3 text-sm text-neutral-200">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { v: string; l: string }[];
}) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block text-neutral-300">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-neutral-800 bg-neutral-950/60 px-3 py-2 text-neutral-100 outline-none focus:border-neutral-500"
      >
        {options.map((o) => (
          <option key={o.v} value={o.v}>
            {o.l}
          </option>
        ))}
      </select>
    </label>
  );
}

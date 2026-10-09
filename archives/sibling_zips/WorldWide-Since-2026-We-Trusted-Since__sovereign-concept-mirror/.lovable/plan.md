
# Wissenschaftliches Forms Arrangement — Data Sovereignty Request Portal

Ein universelles Anfrage-Portal für jede Daten-Integration ins System. Prüft die "Konzeptuale Kohalität" nach wissenschaftlichen Richtlinien + EU-Compliance (AI Act, Digitalisierungs-Akt, Ethics/GDPR), beginnt mit einem "Jokling" (Witz des Tages) und endet mit einer betätigbaren Klingel als Verständnis-Signal. Alles persistent in Lovable Cloud gespeichert, nachweisbar pro Unternehmen.

## Ablauf des Formulars (single-page, mehrstufig wie in den Screenshots)

```text
[0] Jokling — Witz des Tages          ← Eisbrecher, das Nachfrage-Modul witzelt
[1] Unternehmens-Identität            ← Wer fragt Datenhoheit an? (nachweisbar)
[2] Konzept-Spiegelung                ← Wie spiegelt ihr die Fortführende Konstellation?
[3] Kohalitäts-Check                  ← Jog-Funktionalität ohne Clown-Instanz?
[4] Wissenschaftliche Fundamente      ← Daten-Nächstenliebe, Grundprinzipien
[5] EU-Compliance-Matrix              ← AI Act / GDPR / Digital Services / Ethics
[6] Daten-Pipeline-Deklaration        ← Strings, Flüsse, U-Rückführung
[7] Klingel-Signal — Ringle Dingel Dong Dong Dong  ← "Compline verstanden"
[8] Bestätigung + Nachweis-ID         ← Persistenter Beleg
```

Navigation: Back / Next / Skip / Submit + Progress-Dots (visuell wie die Referenz-Screenshots, aber im Design des Projekts, nicht 1:1 kopiert).

## Inhalte pro Sektion

**[0] Jokling des Tages**
- Rotierender wissenschaftlicher Witz (aus einer Liste, tagesbasiert deterministisch)
- Frage: "Habt ihr gelacht?" (Ja / Halb / Konzeptuell verstanden)
- Rahmung: nicht trollig, sondern nachweisliche Richtlinie der Kohalität

**[1] Unternehmens-Identität**
- Legal Name, Rechtsform, Sitz-Land, USt-ID/Handelsregister, Kontakt-DPO, Website, verantwortliche Person

**[2] Konzept-Spiegelung (Ansichtspunkt-Resonanz)**
- Freitext: "Inwiefern spiegelt eure Daten-Inszenierung das Konzept der Fortführenden Konstellation?"
- Freitext: "Legt euren Ansichtspunkt der eigenen Datenhoheit dar"

**[3] Kohalitäts-Check (Jog-Funktionalität)**
- Radio: Fluss der Datenhoheit ohne fremdgesteuerte Rekonstruktion? (Ja / Teilweise / Clown-Instanz-Risiko)
- Freitext: Wie wird die U-förmige Rückführung technisch gewährleistet?

**[4] Wissenschaftliche Fundamente**
- Freitext: Korrespondenz mit dem Grundprinzip der Daten-Nächstenliebe
- Uploads/URLs: wissenschaftliche Quellen, Whitepapers, Peer-Review-Belege

**[5] EU-Compliance-Matrix** (Checkboxen + Kurz-Nachweis-Feld je Punkt)
- GDPR / DSGVO Art. 5, 6, 25, 32
- EU AI Act — Risikoklasse (minimal / limited / high / unacceptable) + Begründung
- Digital Services Act — Rolle (Intermediary / Hosting / Platform / VLOP)
- Digital Markets Act — Gatekeeper-Status
- EU Ethics Guidelines for Trustworthy AI (7 Kernanforderungen)
- Data Governance Act & Data Act — Bereitschaft

**[6] Daten-Pipeline-Deklaration**
- Datenquellen, Datenkategorien (personenbezogen ja/nein, Special Category?), Verarbeitungszwecke, Rechtsgrundlage, Retention, Drittland-Transfers, Sub-Prozessoren
- String-Verbindung: freie Beschreibung "Ping / Pong / Pong-on-Ping" der Datenströme

**[7] Klingel-Signal**
- Große, visuelle SVG-Klingel (Bell), animiert beim Klick, mit hörbarem "Ringle Dingel Dong Dong Dong"-Ton (WebAudio, kurze Glocke)
- Text erscheint nach Klick: „Wusstet ihr schon: Compline of the Datastring — it's nothing Ping Pong, it's a Pong on Ping, the Everyone String!"
- Checkbox: „Wir haben das Compline-Fundament verstanden und spiegeln die Kohalität"
- Ohne Klick ist Submit deaktiviert

**[8] Nachweis**
- Nach Submit: eindeutige Nachweis-ID (z. B. `KOH-2026-XXXX`), Zeitstempel, Zusammenfassung, Download als JSON
- Statusanzeige: „Souveränitäts-Spiegelung bestätigt" oder „Konzeptuelle Divergenz — U-Rückführung"

## Divergenz-Logik (client-seitig, transparent)
Regel-basierter Score aus [2]-[6]:
- Alle Pflichtfelder + Klingel geklickt + AI-Act-Klasse ≠ unacceptable + Kohalitäts-Radio ≠ Clown → **Souveränitäts-Spiegelung bestätigt**
- Sonst → **Konzeptuelle Divergenz** mit konkreten Hinweisen

## Technischer Aufbau

**Neue Route:** `src/routes/index.tsx` wird zur Portal-Landing (ersetzt den Placeholder). Die Formular-Seite liegt unter `src/routes/portal.tsx`. Landing linkt aufs Portal + erklärt Konzept + EU-Compliance-Badges.

**Komponenten** (`src/components/portal/`):
- `PortalWizard.tsx` — Stepper-Container, Progress-Dots, Back/Next/Submit
- `steps/JoklingStep.tsx`, `IdentityStep.tsx`, `MirrorStep.tsx`, `CoherenceStep.tsx`, `ScienceStep.tsx`, `EuComplianceStep.tsx`, `PipelineStep.tsx`, `BellStep.tsx`, `ConfirmationStep.tsx`
- `Bell.tsx` — SVG-Klingel mit Klick-Animation + WebAudio-Ton
- `ProgressDots.tsx`

**State:** React Hook Form + Zod-Schema pro Step; ein Gesamt-Schema für Submit.

**Backend (Lovable Cloud aktivieren):**
- Tabelle `public.sovereignty_requests` — id (uuid), created_at, nachweis_id (text unique), company_json (jsonb), mirror_json, coherence_json, science_json, eu_compliance_json, pipeline_json, jokling_reaction (text), bell_acknowledged (bool), divergence_status (text), score (int)
- RLS: Insert offen für anon (öffentliches Anmelde-Portal); Select nur für authenticated + `has_role(admin)` via separater `user_roles`-Tabelle + `app_role` Enum + `has_role()` SECURITY DEFINER Funktion (nach Projekt-Konvention)
- Grants: `GRANT INSERT ON public.sovereignty_requests TO anon, authenticated; GRANT SELECT ON ... TO authenticated; GRANT ALL ... TO service_role;`
- Server Function `submitSovereigntyRequest` (`src/lib/portal.functions.ts`) — validiert per Zod, generiert `KOH-YYYY-XXXX`, berechnet Divergenz-Score, insert via serverseitigem Supabase-Client
- Server Function `getJoklingOfTheDay` — deterministisch aus Datum, Liste im Server-Modul

**Head/SEO** (in `__root.tsx` + `portal.tsx`): echter Titel "Souveränitäts-Portal — Wissenschaftliches Data Request", Meta-Description, OG/Twitter-Tags.

**Design:** Dunkles, sachlich-wissenschaftliches Theme (angelehnt an die Screenshots — dunkler Karten-Look, abgerundete Buttons, dezente Progress-Dots), aber keine Lovable-Marken. Semantische Tokens in `src/styles.css`, keine hardcoded Farben. Klingel in Akzentfarbe, subtile Motion beim Läuten.

## Bedingt für die Umsetzung

Bevor ich baue, brauche ich zwei Freigaben:

1. **Lovable Cloud aktivieren** (für die Persistenz + Nachweis-ID) — ok?
2. **Sprache:** Portal komplett auf Deutsch, oder bilingual DE/EN (die Compline-Zeile ist ohnehin Englisch)?

Sobald das geklärt ist, setze ich das Portal, das DB-Schema, die Server-Function und die Klingel-Interaktion in einem Rutsch um.

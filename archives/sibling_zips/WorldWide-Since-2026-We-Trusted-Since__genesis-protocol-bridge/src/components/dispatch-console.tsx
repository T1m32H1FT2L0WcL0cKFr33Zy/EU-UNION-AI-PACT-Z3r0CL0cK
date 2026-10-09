import { useMemo, useRef, useState } from "react";
import pledgeAsset from "@/assets/pledge.pdf.asset.json";
import {
  INSTITUTIONS,
  coverLetter,
  defaultSubject,
  type Institution,
} from "@/lib/institutions";

const PLEDGE_URL = pledgeAsset.url;
const PLEDGE_NAME = pledgeAsset.original_filename;
const SENDER_EMAIL = "government-enterprise@ag-thrust.cloud";

export function DispatchConsole() {
  const [activeId, setActiveId] = useState<string>(INSTITUTIONS[0].id);
  const inst: Institution =
    INSTITUTIONS.find((i) => i.id === activeId) ?? INSTITUTIONS[0];

  const subject = useMemo(() => defaultSubject(inst), [inst]);
  const cover = useMemo(() => coverLetter(inst), [inst]);

  const [recipient, setRecipient] = useState<string>("");
  const [customSubject, setCustomSubject] = useState<string>(subject);
  const [customCover, setCustomCover] = useState<string>(cover);

  // Sync defaults when institution changes
  const lastInstId = useRef(inst.id);
  if (lastInstId.current !== inst.id) {
    lastInstId.current = inst.id;
    setCustomSubject(subject);
    setCustomCover(cover);
  }

  const mailto = useMemo(() => {
    const to = recipient || "";
    const body =
      `${customCover}\n\n— — —\nAnhang: ${PLEDGE_NAME}\nDirektlink: ${absoluteUrl(PLEDGE_URL)}\nAbsender: ${SENDER_EMAIL}`;
    return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(
      customSubject,
    )}&body=${encodeURIComponent(body)}`;
  }, [recipient, customSubject, customCover]);

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      flash(`${label} kopiert`);
    } catch {
      flash("Konnte nicht in die Zwischenablage kopieren");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr]">
      {/* Institution Picker */}
      <aside className="flex flex-col gap-2">
        <div
          className="metallic-gold mb-1"
          style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", fontWeight: 800 }}
        >
          Empfänger-Institution
        </div>
        <div className="flex max-h-[460px] flex-col gap-1 overflow-y-auto pr-1">
          {INSTITUTIONS.map((i) => {
            const active = i.id === activeId;
            return (
              <button
                key={i.id}
                type="button"
                onClick={() => setActiveId(i.id)}
                className="text-left rounded-sm border px-3 py-2 transition"
                style={{
                  borderColor: active ? "#fcf6ba" : "var(--gold-line)",
                  background: active
                    ? "rgba(191,149,63,0.18)"
                    : "rgba(0,0,0,0.4)",
                  color: active ? "#fff" : "#cfcfd5",
                }}
              >
                <div style={{ fontWeight: 800, fontSize: 12, letterSpacing: 1 }}>
                  {i.shortName}
                </div>
                <div style={{ fontSize: 10.5, opacity: 0.85 }}>{i.desc}</div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Compose */}
      <div className="flex flex-col gap-4">
        <FieldRow label="Institution">
          <div className="rounded-sm border border-[var(--gold-line)] bg-black/40 px-3 py-2 text-white">
            {inst.name}{" "}
            <a
              href={inst.url}
              target="_blank"
              rel="noreferrer"
              className="metallic-gold ml-2"
              style={{ fontSize: 10, letterSpacing: 2, textTransform: "uppercase", fontWeight: 700 }}
            >
              {inst.channel === "portal" ? "Tech-Portal öffnen ↗" : "Offizielle Stelle öffnen ↗"}
            </a>
          </div>
        </FieldRow>

        <FieldRow
          label="Empfänger (E-Mail)"
          help={
            inst.channel === "portal"
              ? "Tech-Portals erwarten kein To-Feld — Cover Letter wird in das Pitch-Formular eingefügt."
              : "Adresse manuell eintragen (offizielle Sekretariate / Kontaktstellen)."
          }
        >
          <input
            type="email"
            placeholder={
              inst.channel === "portal"
                ? "optional — Portal nutzt eigenes Formular"
                : "z. B. contact@institution.org"
            }
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            className="w-full rounded-sm border border-[var(--gold-line)] bg-black/40 px-3 py-2 text-white outline-none focus:border-[#fcf6ba]"
          />
        </FieldRow>

        <FieldRow label="Betreff">
          <input
            type="text"
            value={customSubject}
            onChange={(e) => setCustomSubject(e.target.value)}
            className="w-full rounded-sm border border-[var(--gold-line)] bg-black/40 px-3 py-2 text-white outline-none focus:border-[#fcf6ba]"
          />
        </FieldRow>

        <FieldRow
          label="Cover Letter (auto-generiert, editierbar)"
          help="Vorbefülltes Deckblatt — individuell anpassbar. Wird automatisch in den E-Mail-Body übernommen."
        >
          <textarea
            rows={14}
            value={customCover}
            onChange={(e) => setCustomCover(e.target.value)}
            className="w-full rounded-sm border border-[var(--gold-line)] bg-black/40 px-3 py-2 font-mono text-[12.5px] leading-relaxed text-white outline-none focus:border-[#fcf6ba]"
          />
        </FieldRow>

        <FieldRow label="Anhang (PDF)">
          <div className="flex flex-wrap items-center gap-2 rounded-sm border border-[var(--gold-line)] bg-black/40 px-3 py-2">
            <span className="metallic-gold" style={{ fontWeight: 700, fontSize: 13 }}>
              📎 {PLEDGE_NAME}
            </span>
            <span className="text-xs text-[#cfcfd5]">
              {(pledgeAsset.size / 1024).toFixed(1)} KB · application/pdf
            </span>
            <a
              href={PLEDGE_URL}
              target="_blank"
              rel="noreferrer"
              className="case-link ml-auto"
            >
              Vorschau
            </a>
            <a href={PLEDGE_URL} download={PLEDGE_NAME} className="case-link">
              Download
            </a>
          </div>
          <p className="mt-1 text-xs text-[#a8a8b0]">
            Hinweis: `mailto:` kann technisch keine Datei automatisch anhängen.
            Lade das PDF einmal herunter und füge es im geöffneten E-Mail-Client
            als Anhang bei. Beim Tech-Portal lädst du dieselbe Datei im
            Upload-Feld hoch.
          </p>
        </FieldRow>

        <div className="flex flex-wrap gap-2 pt-2">
          <a href={mailto} className="case-link" style={{ minWidth: 180 }}>
            ✉ E-Mail-Entwurf öffnen
          </a>
          {inst.channel === "portal" && (
            <a
              href={inst.url}
              target="_blank"
              rel="noreferrer"
              className="case-link"
              style={{ minWidth: 180 }}
            >
              🌐 Tech-Portal öffnen
            </a>
          )}
          <button
            type="button"
            className="case-link"
            onClick={() => copy(customCover, "Cover Letter")}
          >
            Cover Letter kopieren
          </button>
          <button
            type="button"
            className="case-link"
            onClick={() => copy(customSubject, "Betreff")}
          >
            Betreff kopieren
          </button>
          <button
            type="button"
            className="case-link"
            onClick={() =>
              copy(
                `Betreff: ${customSubject}\nEmpfänger: ${recipient || "—"}\nAnhang: ${PLEDGE_NAME}\nDirektlink: ${absoluteUrl(PLEDGE_URL)}\n\n${customCover}`,
                "Komplettes Paket",
              )
            }
          >
            Alles kopieren
          </button>
        </div>
      </div>
    </div>
  );
}

function FieldRow({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        className="metallic-gold mb-1 block"
        style={{ fontSize: 10, letterSpacing: 2.5, textTransform: "uppercase", fontWeight: 800 }}
      >
        {label}
      </label>
      {children}
      {help && <p className="mt-1 text-xs text-[#a8a8b0]">{help}</p>}
    </div>
  );
}

// Tiny ephemeral toast
function flash(message: string) {
  if (typeof document === "undefined") return;
  const el = document.createElement("div");
  el.textContent = message;
  el.style.cssText =
    "position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:rgba(191,149,63,0.95);color:#000819;font-weight:800;letter-spacing:1px;text-transform:uppercase;font-size:11px;padding:8px 16px;border-radius:4px;z-index:9999;box-shadow:0 0 18px rgba(252,246,186,0.4)";
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1800);
}

function absoluteUrl(path: string) {
  if (typeof window === "undefined") return path;
  if (/^https?:/.test(path)) return path;
  return `${window.location.origin}${path}`;
}

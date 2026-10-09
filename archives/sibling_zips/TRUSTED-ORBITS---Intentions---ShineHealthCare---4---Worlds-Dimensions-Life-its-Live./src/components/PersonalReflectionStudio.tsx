import React, { useState, useEffect } from 'react';
import {
  Heart,
  Edit3,
  Save,
  Trash2,
  Download,
  Sparkles,
  CheckCircle,
  Compass,
  MessageCircle,
  Layers,
} from 'lucide-react';
import { OFFICIAL_AUTHOR } from '../data/paperContent';

interface DimensionItem {
  id: string;
  name: string;
  icon: string;
  category: string;
  coreQuote: string;
  reflectionPrompt: string;
}

const DIMENSIONS_OF_RESPECT: DimensionItem[] = [
  {
    id: 'menschen',
    name: 'Mensch & Begegnung',
    icon: '🤝',
    category: 'Gemeinschaft',
    coreQuote: '„Ein Mensch ist kein Rechtschreibfehler.“',
    reflectionPrompt: 'Wie begegne ich Menschen, die völlig anders denken als ich? Wo halte ich den Denkraum offen?',
  },
  {
    id: 'tiere',
    name: 'Tiere als Mitgeschöpfe',
    icon: '🐾',
    category: 'Lebensraum',
    coreQuote: '„Tiere erinnern uns daran, dass der Mensch nicht allein auf dieser Welt ist.“',
    reflectionPrompt: 'Welche Rolle spielen Tiere in meinem Lebensalltag und in meiner Wahrnehmung von Natur?',
  },
  {
    id: 'pflanzen',
    name: 'Pflanzen & Lebende Systeme',
    icon: '🌱',
    category: 'Ökologie',
    coreQuote: '„Pflanzen sind nicht einfach nur Rohstoff. Sie sind Teil lebender Systeme.“',
    reflectionPrompt: 'Wie achte ich auf die natürlichen Grundlagen von Nahrung, Wasser und biologischen Kreisläufen?',
  },
  {
    id: 'natur',
    name: 'Natur & Kreisläufe',
    icon: '🌲',
    category: 'Kontext',
    coreQuote: '„Manchmal braucht Entwicklung einfach Zeit.“',
    reflectionPrompt: 'Wo erlaube ich mir und anderen Geduld, anstatt sofortige Ergebnisse zu erzwingen?',
  },
  {
    id: 'wetter',
    name: 'Wetter & steter Wandel',
    icon: '⛅',
    category: 'Dynamik',
    coreQuote: '„Die Welt steht niemals vollkommen still.“',
    reflectionPrompt: 'Welche Veränderungen in meinem Leben kann ich als natürliche Bewegung annehmen?',
  },
  {
    id: 'stein',
    name: 'Erde & der Stein',
    icon: '🪨',
    category: 'Geschichte',
    coreQuote: '„Nicht alles muss lebendig sein, um Teil unserer Geschichte zu sein.“',
    reflectionPrompt: 'Was trägt in meinem Leben stille Beständigkeit und verbindet mich mit Geschichte?',
  },
  {
    id: 'horizont',
    name: 'Über den Tellerrand',
    icon: '🔭',
    category: 'Erkenntnis',
    coreQuote: '„Manchmal beginnt ein neuer Gedanke dort, wo die alte Erklärung nicht mehr ausreicht.“',
    reflectionPrompt: 'Welche unbequeme Frage hat mein Weltbild zuletzt erweitert?',
  },
  {
    id: 'negatives',
    name: 'Fehler & das Negative',
    icon: '⚡',
    category: 'Reife',
    coreQuote: '„Aus der Vergangenheit kann man lernen, ohne in ihr wohnen zu müssen.“',
    reflectionPrompt: 'Welche vergangene Fehlentscheidung hat mich zu einem achtsameren Menschen gemacht?',
  },
  {
    id: 'freiheit',
    name: 'Freiheit des Denkens',
    icon: '💡',
    category: 'Verantwortung',
    coreQuote: '„Was wäre, wenn? – Und danach: Jetzt prüfen wir es.“',
    reflectionPrompt: 'Wo verbinde ich kreative Offenheit mit wissenschaftlicher und ethischer Prüfung?',
  },
  {
    id: 'frieden',
    name: 'Frieden für alle',
    icon: '🕊️',
    category: 'Zukunft',
    coreQuote: '„Nicht zu behaupten, dass man angekommen ist – sondern dankbar zu sein, dass man weitergehen darf.“',
    reflectionPrompt: 'Welchen konkreten Schritt kann ich heute für Frieden in meinem Umfeld tun?',
  },
];

const LOCAL_STORAGE_KEY = 'trusted_orbits_personal_reflections';

export const PersonalReflectionStudio: React.FC = () => {
  const [selectedDimension, setSelectedDimension] = useState<DimensionItem>(DIMENSIONS_OF_RESPECT[9]);
  const [notes, setNotes] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setNotes(stored);
      }
    } catch {
      // ignore
    }
  }, []);

  const handleSaveNotes = () => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, notes);
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2500);
    } catch {
      // ignore
    }
  };

  const handleInsertPrompt = (prompt: string, title: string) => {
    const timestamp = new Date().toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' });
    const template = `\n\n### Reflexion: ${title} (${timestamp})\n*Frage: ${prompt}*\n- Meine Gedanken: `;
    setNotes((prev) => prev + template);
  };

  const handleDownload = () => {
    const element = document.createElement('a');
    const file = new Blob([notes], { type: 'text/markdown;charset=utf-8' });
    element.href = URL.createObjectURL(file);
    element.download = `Persoenliche_Reflexion_Trusted_Orbits_${Date.now()}.md`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const handleClear = () => {
    if (window.confirm('Möchtest du deine Notizen wirklich leeren?')) {
      setNotes('');
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-rose-500/30 bg-slate-950/80 shadow-2xl space-y-6 relative overflow-hidden">
      {/* Glow Refraction */}
      <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-rose-500/10 via-amber-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40">
              <Heart className="w-4 h-4" />
            </span>
            <h2 className="text-xl font-bold font-heading text-rose-100">
              Kosmos des Respekts & Persönlicher Denkraum
            </h2>
          </div>
          <p className="text-xs text-slate-400 font-mono-tech mt-1">
            Inspiriert von den 10 Dimensionen des Dankes von {OFFICIAL_AUTHOR} — Eigener privater Reflexionsraum (lokal gespeichert)
          </p>
        </div>

        <span className="text-[11px] font-mono-tech px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300">
          10 Resonanz-Felder • 100% Privat
        </span>
      </div>

      {/* 10 Dimension Buttons */}
      <div className="space-y-2">
        <div className="text-xs font-mono-tech text-slate-400 flex items-center justify-between">
          <span>DIE 10 DIMENSIONEN DES DANKES & DES FRIEDENS:</span>
          <span className="text-rose-300">Klicken für Leitgedanken & Frage</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 font-mono-tech text-xs">
          {DIMENSIONS_OF_RESPECT.map((dim) => {
            const isSelected = selectedDimension.id === dim.id;
            return (
              <button
                key={dim.id}
                onClick={() => setSelectedDimension(dim)}
                className={`p-3 rounded-2xl border flex flex-col justify-between items-start gap-1.5 transition-all text-left min-h-[76px] ${
                  isSelected
                    ? 'bg-gradient-to-br from-rose-500/35 to-amber-500/25 border-rose-400 text-rose-100 shadow-lg shadow-rose-500/15 ring-1 ring-rose-400/50'
                    : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:text-white hover:bg-slate-850 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-lg">{dim.icon}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-950 text-slate-400 border border-slate-800">
                    {dim.category}
                  </span>
                </div>
                <span className="font-bold text-xs leading-snug">
                  {dim.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Dimension Detail Card */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-rose-500/10 via-slate-900 to-amber-500/10 border border-rose-500/30 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-xl">{selectedDimension.icon}</span>
            <h3 className="text-sm font-bold font-heading text-rose-200">
              {selectedDimension.name} — <span className="font-mono-tech font-normal text-slate-400">{selectedDimension.category}</span>
            </h3>
          </div>

          <button
            onClick={() => handleInsertPrompt(selectedDimension.reflectionPrompt, selectedDimension.name)}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 text-rose-200 text-xs font-mono-tech transition-all flex items-center gap-1.5 shadow-sm"
          >
            <Edit3 className="w-3.5 h-3.5 text-rose-300" />
            <span>In mein Journal einfügen</span>
          </button>
        </div>

        <blockquote className="text-xs sm:text-sm italic text-amber-200/90 pl-3 border-l-2 border-rose-400 py-0.5">
          {selectedDimension.coreQuote}
        </blockquote>

        <p className="text-xs text-slate-300 font-mono-tech">
          <strong>Reflexionsimpuls:</strong> {selectedDimension.reflectionPrompt}
        </p>
      </div>

      {/* Private Local Journal Textarea */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-mono-tech text-slate-400">
          <div className="flex items-center gap-2">
            <Edit3 className="w-3.5 h-3.5 text-rose-400" />
            <span>MEIN PERSÖNLICHES REFLEXIONS-JOURNAL (LOKAL GESPEICHERT):</span>
          </div>

          <div className="flex items-center gap-2">
            {notes && (
              <>
                <button
                  onClick={handleDownload}
                  className="hover:text-slate-200 transition-colors flex items-center gap-1"
                  title="Als Markdown herunterladen"
                >
                  <Download className="w-3 h-3" />
                  <span>Export</span>
                </button>
                <button
                  onClick={handleClear}
                  className="hover:text-red-400 transition-colors flex items-center gap-1"
                  title="Notizen löschen"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Leeren</span>
                </button>
              </>
            )}
          </div>
        </div>

        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Schreibe hier deine eigenen Fragen, Gedanken, Widersprüche oder Erkenntnisse nieder... (wird nur in deinem Browser gespeichert)"
          rows={6}
          className="w-full p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 focus:border-rose-400 text-slate-200 text-xs sm:text-sm font-sans leading-relaxed focus:outline-none transition-colors"
        />

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] text-slate-500 font-mono-tech">
            {notes.length} Zeichen • Automatisch im lokalen Speicher deines Browsers geschützt
          </span>

          <button
            onClick={handleSaveNotes}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-rose-500/30 to-amber-500/30 border border-rose-400/60 hover:border-rose-300 text-rose-200 font-mono-tech text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md"
          >
            {isSaved ? <CheckCircle className="w-4 h-4 text-emerald-400" /> : <Save className="w-4 h-4 text-rose-300" />}
            <span>{isSaved ? 'Gespeichert!' : 'Notizen sichern'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

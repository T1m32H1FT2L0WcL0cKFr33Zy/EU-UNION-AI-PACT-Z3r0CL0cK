import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect, useCallback } from "react";
import { Eye, EyeOff } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Background from "@/components/portal/Background";
import DataStream from "@/components/portal/DataStream";
import PortalContent from "@/components/portal/PortalContent";
import EmailEditor from "@/components/portal/EmailEditor";
import SignatureField from "@/components/portal/SignatureField";
import AdminPanel from "@/components/portal/AdminPanel";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const [isLogged, setIsLogged] = useState(false);
  const [topText, setTopText] = useState("");
  const [bottomText, setBottomText] = useState("");
  const [signatureData, setSignatureData] = useState("");
  const [showSignature, setShowSignature] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Initial laden + Realtime Sync
  useEffect(() => {
    let mounted = true;

    const load = async () => {
      const { data } = await supabase
        .from("portal_config")
        .select("*")
        .eq("id", "main")
        .maybeSingle();
      if (mounted && data) {
        setTopText(data.top_text || "");
        setBottomText(data.bottom_text || "");
        setSignatureData(data.signature_data || "");
        setShowSignature(data.show_signature !== false);
      }
      if (mounted) setLoading(false);
    };
    load();

    const channel = supabase
      .channel("portal_config_changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "portal_config" },
        (payload) => {
          const d = payload.new as any;
          if (!d) return;
          setTopText(d.top_text || "");
          setBottomText(d.bottom_text || "");
          setSignatureData(d.signature_data || "");
          setShowSignature(d.show_signature !== false);
        }
      )
      .subscribe();

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    const { error } = await supabase.from("portal_config").upsert({
      id: "main",
      top_text: topText,
      bottom_text: bottomText,
      signature_data: signatureData,
      show_signature: showSignature,
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) alert("Fehler beim Speichern: " + error.message);
    else alert("Portal-Daten erfolgreich gespeichert.");
  }, [topText, bottomText, signatureData, showSignature]);

  return (
    <div className="min-h-screen bg-background relative selection:bg-gold/30 selection:text-white">
      <Background />
      <DataStream />

      <AdminPanel
        isLoggedIn={isLogged}
        onLogin={setIsLogged}
        onSave={handleSave}
        saving={saving}
      />

      {loading && (
        <div className="fixed inset-0 z-[2000] bg-background/80 backdrop-blur-md flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-gold/30 border-t-gold rounded-full animate-spin" />
            <span className="text-gold text-[10px] font-black uppercase tracking-[0.5em] animate-pulse">
              Initialisiere Portalsystem...
            </span>
          </div>
        </div>
      )}

      <main className="relative z-10 flex flex-col items-center py-20 px-8 max-w-4xl mx-auto space-y-12">
        {/* Symmetrisch: Textbox OBEN */}
        <EmailEditor
          value={topText}
          onChange={setTopText}
          placeholder="Schreib deinen E-Mail Text hier (oben)..."
          isEditable={isLogged}
          label="◆ E-Mail Text · Oben ◆"
        />

        {/* Logo / Portal mit Glow-Hover */}
        <div className="hover-glow p-4 rounded-3xl">
          <PortalContent />
        </div>

        {/* Symmetrisch: Textbox UNTEN (separat bearbeitbar) */}
        <EmailEditor
          value={bottomText}
          onChange={setBottomText}
          placeholder="Schreib deinen E-Mail Text hier (unten)..."
          isEditable={isLogged}
          label="◆ E-Mail Text · Unten ◆"
        />

        {/* Signatur */}
        <div className="flex flex-col items-center w-full">
          {isLogged && (
            <button
              onClick={() => setShowSignature((s) => !s)}
              className="mb-4 flex items-center gap-2 px-6 py-2 bg-gold/10 border border-gold/40 rounded-full text-gold text-xs font-black tracking-widest uppercase hover:bg-gold/20 transition-all"
              type="button"
            >
              {showSignature ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              Signatur-Feld {showSignature ? "Ausblenden" : "Einblenden"}
            </button>
          )}

          <SignatureField
            isVisible={showSignature}
            initialData={signatureData}
            onSave={setSignatureData}
            isEditable={isLogged}
          />
        </div>

        <footer className="pt-20 text-gold/20 text-[8px] tracking-[0.5em] uppercase text-center pb-8">
          Stellar Infrastructure • Secured by HNOSS Global Corp
        </footer>
      </main>
    </div>
  );
}

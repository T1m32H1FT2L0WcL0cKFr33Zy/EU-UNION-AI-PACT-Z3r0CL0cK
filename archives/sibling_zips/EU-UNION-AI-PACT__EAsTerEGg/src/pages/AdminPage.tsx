import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CrystalBackground from "@/components/CrystalBackground";
import { supabase } from "@/integrations/supabase/client";

interface Registration {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  birthday: string;
  city: string;
  company: string;
  created_at: string;
  approved: boolean;
  email_verified: boolean;
}

interface Wish {
  id: string;
  wish: string;
  created_at: string;
}

const AdminPage = () => {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [tab, setTab] = useState<"pending" | "approved" | "wishes">("pending");
  const [selected, setSelected] = useState<Registration | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAdminAndLoad();
  }, []);

  const checkAdminAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate("/");
      return;
    }

    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", session.user.id);

    const admin = roles?.some((r: any) => r.role === "admin");
    if (!admin) {
      navigate("/");
      return;
    }

    setIsAdmin(true);
    await loadData();
    setLoading(false);
  };

  const loadData = async () => {
    const [regsResult, wishesResult] = await Promise.all([
      supabase.from("registrations").select("*").order("created_at", { ascending: false }),
      supabase.from("wishes").select("*").order("created_at", { ascending: false }),
    ]);
    setRegistrations((regsResult.data as Registration[]) || []);
    setWishes((wishesResult.data as Wish[]) || []);
  };

  const approve = async (id: string) => {
    await supabase.from("registrations").update({ approved: true }).eq("id", id);
    await loadData();
    setSelected(null);
  };

  const reject = async (id: string) => {
    await supabase.from("registrations").delete().eq("id", id);
    await loadData();
    setSelected(null);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/");
  };

  const calcAge = (birthday: string) => {
    const birth = new Date(birthday);
    const diff = Date.now() - birth.getTime();
    return Math.floor(diff / (365.25 * 24 * 60 * 60 * 1000));
  };

  if (loading) {
    return (
      <div className="w-screen h-screen flex items-center justify-center bg-background">
        <p className="text-gold font-display tracking-[4px] animate-pulse">LADE ADMIN-VAULT...</p>
      </div>
    );
  }

  if (!isAdmin) return null;

  const pending = registrations.filter((r) => !r.approved);
  const approved = registrations.filter((r) => r.approved);

  return (
    <div className="relative w-screen min-h-screen overflow-y-auto bg-background">
      <CrystalBackground />

      <div className="relative z-10 p-6 md:p-10 max-w-[1200px] mx-auto">
        <div className="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <div className="badge-green mb-2">ADMIN PORTAL</div>
            <h1 className="font-display text-2xl md:text-4xl metallic-text tracking-[6px]">
              KONTROLLZENTRUM
            </h1>
            <p className="text-silver/50 text-xs tracking-[3px] uppercase font-display mt-1">
              sTarLighTsMoveMenTz • LCL Administration
            </p>
          </div>
          <button onClick={handleLogout} className="btn-glow !py-2 !px-4 !text-xs">
            Logout
          </button>
        </div>

        <div className="flex gap-2 mb-6 flex-wrap">
          {[
            { key: "pending", label: `Wartend (${pending.length})` },
            { key: "approved", label: `Freigeschaltet (${approved.length})` },
            { key: "wishes", label: `Sternwünsche (${wishes.length})` },
          ].map((t) => (
            <button
              key={t.key}
              onClick={() => { setTab(t.key as any); setSelected(null); }}
              className={`font-display text-xs tracking-[2px] uppercase px-4 py-2 rounded-lg border transition-all ${
                tab === t.key
                  ? "border-gold bg-gold/10 text-gold"
                  : "border-muted text-muted-foreground hover:border-gold/30"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="glass-panel p-4 md:p-6">
              {tab === "wishes" ? (
                wishes.length === 0 ? (
                  <p className="text-muted-foreground text-sm text-center py-8">Noch keine Sternwünsche</p>
                ) : (
                  <div className="space-y-3">
                    {wishes.map((w) => (
                      <div key={w.id} className="p-4 rounded-xl border border-gold/10 bg-gold/5 hover:border-gold/30 transition-colors">
                        <p className="text-foreground text-sm mb-2">⭐ {w.wish}</p>
                        <p className="text-muted-foreground text-xs font-mono">
                          {new Date(w.created_at).toLocaleString("de-DE")}
                        </p>
                      </div>
                    ))}
                  </div>
                )
              ) : (
                <>
                  {(tab === "pending" ? pending : approved).length === 0 ? (
                    <p className="text-muted-foreground text-sm text-center py-8">
                      {tab === "pending" ? "Keine wartenden Anfragen" : "Noch keine freigeschalteten Nutzer"}
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-gold/10">
                            <th className="text-left py-2 px-3 text-gold font-display text-xs tracking-wider">Status</th>
                            <th className="text-left py-2 px-3 text-gold font-display text-xs tracking-wider">Name</th>
                            <th className="text-left py-2 px-3 text-gold font-display text-xs tracking-wider hidden md:table-cell">Unternehmen</th>
                            <th className="text-left py-2 px-3 text-gold font-display text-xs tracking-wider hidden md:table-cell">E-Mail</th>
                            <th className="text-left py-2 px-3 text-gold font-display text-xs tracking-wider">Aktion</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(tab === "pending" ? pending : approved).map((r) => (
                            <tr
                              key={r.id}
                              className="border-b border-muted/20 hover:bg-gold/5 transition-colors cursor-pointer"
                              onClick={() => setSelected(r)}
                            >
                              <td className="py-3 px-3">
                                <span className={`text-lg ${r.approved ? "text-accent" : "text-gold"}`}>
                                  {r.approved ? "✅" : "🟡"}
                                </span>
                              </td>
                              <td className="py-3 px-3 text-foreground">{r.first_name} {r.last_name}</td>
                              <td className="py-3 px-3 text-muted-foreground hidden md:table-cell">
                                {r.company || "Privatperson"}
                              </td>
                              <td className="py-3 px-3 text-muted-foreground hidden md:table-cell font-mono text-xs">
                                {r.email}
                              </td>
                              <td className="py-3 px-3">
                                <button
                                  onClick={(e) => { e.stopPropagation(); setSelected(r); }}
                                  className="text-gold hover:text-foreground text-xs font-display tracking-wider transition-colors"
                                >
                                  [Prüfen]
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="lg:col-span-1">
            {selected ? (
              <div className="glass-panel p-5 sticky top-6">
                <h3 className="font-display text-xs tracking-[3px] text-gold uppercase mb-4">
                  Detail-Zertifizierung
                </h3>
                <div className="space-y-3 text-sm">
                  <Detail label="Name" value={`${selected.first_name} ${selected.last_name}`} />
                  <Detail label="E-Mail" value={selected.email} />
                  <Detail label="Geburtsdatum" value={`${selected.birthday} (${calcAge(selected.birthday)} Jahre)`} />
                  <Detail label="Wohnort" value={selected.city} />
                  <Detail label="Unternehmen" value={selected.company || "Privatperson"} />
                  <Detail label="Registrierung" value={new Date(selected.created_at).toLocaleString("de-DE")} />
                  <Detail label="E-Mail verifiziert" value={selected.email_verified ? "✅ Ja" : "❌ Nein"} />
                  <Detail label="Mission bestätigt" value="✅ Ja" />
                  <Detail label="Compliance" value="✅ EU-Richtlinien & Intern" />
                </div>
                {!selected.approved && (
                  <div className="flex gap-2 mt-6">
                    <button onClick={() => approve(selected.id)} className="btn-glow flex-1 !py-2 !text-xs !border-accent !text-accent hover:!bg-accent">
                      Freigeben
                    </button>
                    <button
                      onClick={() => reject(selected.id)}
                      className="flex-1 py-2 text-xs border border-destructive text-destructive rounded-lg font-display tracking-wider hover:bg-destructive hover:text-foreground transition-all"
                    >
                      Ablehnen
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-panel p-5 text-center">
                <p className="text-muted-foreground text-sm py-8">
                  Wähle einen Eintrag zur Prüfung aus
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="glass-panel p-4 mt-6 text-center">
          <p className="text-muted-foreground text-xs tracking-wider">
            Admin-Benachrichtigungen werden an{" "}
            <span className="text-gold font-display">PremiumLights@LikeWise.Live</span>{" "}
            gesendet
          </p>
        </div>
      </div>
    </div>
  );
};

const Detail = ({ label, value }: { label: string; value: string }) => (
  <div className="flex flex-col">
    <span className="text-muted-foreground text-[10px] tracking-[2px] uppercase font-display">{label}</span>
    <span className="text-foreground text-sm">{value}</span>
  </div>
);

export default AdminPage;

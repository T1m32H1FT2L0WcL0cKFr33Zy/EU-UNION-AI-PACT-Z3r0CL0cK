import { useState } from "react";
import { useNavigate } from "react-router-dom";
import WarpBackground from "@/components/WarpBackground";
import ShootingStars from "@/components/ShootingStars";
import { supabase } from "@/integrations/supabase/client";

const TRASH_DOMAINS = [
  "10minutemail.com","guerrillamail.com","mailinator.com","tempmail.com",
  "throwaway.email","yopmail.com","trashmail.com","sharklasers.com",
  "guerrillamailblock.com","grr.la","dispostable.com","temp-mail.org",
];

const RegisterPage = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: "", lastName: "", email: "", birthday: "",
    city: "", company: "", password: "", confirmPassword: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [missionAgreed, setMissionAgreed] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (key: string, value: string) => setForm((p) => ({ ...p, [key]: value }));

  const isTrashEmail = (email: string) => {
    const domain = email.split("@")[1]?.toLowerCase();
    return TRASH_DOMAINS.some((d) => domain?.includes(d));
  };

  const handleSubmit = async () => {
    const { firstName, lastName, email, birthday, city, password, confirmPassword } = form;

    if (!firstName || !lastName || !email || !birthday || !city || !password) {
      setMessage("Bitte alle Pflichtfelder ausfüllen."); return;
    }
    if (password !== confirmPassword) {
      setMessage("Passwörter stimmen nicht überein."); return;
    }
    if (password.length < 8) {
      setMessage("Passwort muss mindestens 8 Zeichen lang sein."); return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setMessage("Bitte eine gültige E-Mail-Adresse eingeben."); return;
    }
    if (isTrashEmail(email)) {
      setMessage("Bitte nutze eine dauerhafte, seriöse E-Mail-Adresse. Wegwerf-E-Mails sind nicht zulässig."); return;
    }
    if (!agreed || !missionAgreed) {
      setMessage("Bitte bestätige die Compliance und die Mission."); return;
    }

    setLoading(true);

    // 1. Create auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: window.location.origin },
    });

    if (authError) {
      setMessage(authError.message);
      setLoading(false);
      return;
    }

    // 2. Save registration data to DB
    const { error: regError } = await supabase.from("registrations").insert({
      first_name: firstName,
      last_name: lastName,
      email,
      birthday,
      city,
      company: form.company || "",
      approved: false,
      email_verified: false,
    });

    if (regError) {
      setMessage("Fehler bei der Registrierung: " + regError.message);
      setLoading(false);
      return;
    }

    // Sign out after registration (user needs admin approval first)
    await supabase.auth.signOut();

    setSuccess(true);
    setMessage("Deine Anfrage wurde übermittelt! Du erhältst eine Bestätigung, sobald dein Zugang freigeschaltet wurde.");
    setLoading(false);
  };

  const Field = ({ label, field, type = "text", placeholder = "" }: { label: string; field: string; type?: string; placeholder?: string }) => (
    <div className="input-group-styled">
      <label className="label-gold">{label}</label>
      <input
        type={type}
        placeholder={placeholder}
        value={(form as any)[field]}
        onChange={(e) => update(field, e.target.value)}
        className="input-dark"
      />
    </div>
  );

  return (
    <div className="relative w-screen min-h-screen overflow-y-auto bg-background">
      <WarpBackground />
      <ShootingStars />

      <div className="relative z-[10001] flex items-start justify-center min-h-screen w-full py-10 px-4">
        <div className="glass-panel p-8 md:p-12 max-w-[700px] w-full pointer-events-auto">
          <div className="badge-green mb-4">REGISTRIERUNG & ZERTIFIZIERUNG</div>
          <h1 className="font-display text-3xl md:text-4xl metallic-text tracking-[6px] mb-2">
            REQUEST
          </h1>
          <p className="text-silver/60 text-xs tracking-[3px] uppercase mb-6 font-display">
            Verifiziertes Onboarding • sTarLighTsMoveMenTz
          </p>

          {!success ? (
            <div className="flex flex-col gap-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Vorname *" field="firstName" placeholder="Max" />
                <Field label="Nachname *" field="lastName" placeholder="Mustermann" />
              </div>
              <Field label="E-Mail-Adresse *" field="email" type="email" placeholder="name@domain.com" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Geburtsdatum *" field="birthday" type="date" />
                <Field label="Wohnort *" field="city" placeholder="Berlin" />
              </div>
              <Field label="Unternehmen (optional)" field="company" placeholder="Muster GmbH" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Passwort *" field="password" type="password" placeholder="••••••••" />
                <Field label="Passwort bestätigen *" field="confirmPassword" type="password" placeholder="••••••••" />
              </div>

              <div className="mt-4 p-4 rounded-xl border border-accent/20 bg-accent/5">
                <h3 className="text-accent font-display text-xs tracking-[2px] uppercase font-bold mb-2">
                  Unsere Mission
                </h3>
                <p className="text-silver/70 text-xs leading-relaxed">
                  <strong className="text-gold">LCL - Love Crowns Love</strong> und <strong className="text-gold">Hnoss.PrisManTHarIOn</strong> stehen
                  für eine ethisch fundierte, transparente und friedliche Gemeinschaft. Wir agieren auf Basis
                  strenger EU-Richtlinien und unserer eigenen Compliance. Jeder Zugang wird individuell geprüft,
                  um die Integrität unserer Community zu wahren.
                </p>
              </div>

              <label className="flex items-start gap-3 mt-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={missionAgreed}
                  onChange={(e) => setMissionAgreed(e.target.checked)}
                  className="mt-1 accent-gold w-4 h-4"
                />
                <span className="text-silver/60 text-xs leading-relaxed group-hover:text-silver/80 transition-colors">
                  Ich bestätige, dass ich die Mission von <strong className="text-gold">LCL</strong> und <strong className="text-gold">Hnoss.PrisManTHarIOn</strong> verstehe 
                  und mich aus freien Stücken registriere.
                </span>
              </label>

              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="mt-1 accent-gold w-4 h-4"
                />
                <span className="text-silver/60 text-xs leading-relaxed group-hover:text-silver/80 transition-colors">
                  Ich akzeptiere die <strong className="text-gold">EU-Datenschutzrichtlinien (DSGVO)</strong>, die interne Compliance
                  und bestätige, dass meine Angaben wahrheitsgemäß und vollständig sind.
                  Es werden keine rechtlichen Aspekte abgetreten, die von sTarLighTsMoveMenTz eingepflegt wurden.
                </span>
              </label>

              <div className="p-3 rounded-lg border border-gold/10 bg-gold/5 mt-2">
                <p className="text-foreground/40 text-[10px] leading-relaxed tracking-wider">
                  <strong className="text-silver/70">RECHTLICHE SOUVERÄNITÄT:</strong> Wir widersprechen der Einbeziehung fremder AGB 
                  oder externer Regelwerke. Unsere Plattform operiert strikt nach EU-Richtlinien und unserer eigenen Compliance. 
                  Die Erhebung Ihrer Daten dient ausschließlich der Zertifizierung und wird nach AES-256 / TLS 1.3 Standards gesichert.
                </p>
              </div>

              <button onClick={handleSubmit} className="btn-glow mt-4" disabled={loading}>
                {loading ? "Wird übermittelt..." : "Registrierung anfordern"}
              </button>

              {message && (
                <p className="text-destructive text-sm text-center tracking-wider font-display mt-2">
                  {message}
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-5xl mb-4">✅</div>
              <p className="text-accent font-display text-sm tracking-[2px] uppercase mb-4">
                Anfrage übermittelt
              </p>
              <p className="text-silver/60 text-xs leading-relaxed max-w-md mx-auto mb-6">
                {message}
              </p>
              <button onClick={() => navigate("/")} className="btn-glow">
                Zurück zum Login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;

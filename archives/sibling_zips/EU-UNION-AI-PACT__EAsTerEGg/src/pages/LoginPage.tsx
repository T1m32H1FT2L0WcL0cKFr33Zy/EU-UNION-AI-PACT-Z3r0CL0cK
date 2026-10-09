import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import WarpBackground from "@/components/WarpBackground";
import ShootingStars from "@/components/ShootingStars";
import koboldImg from "@/assets/kobold.png";
import { supabase } from "@/integrations/supabase/client";

const KOBOLD_LINKS = [
  { url: "https://eclectic-strudel-f09fa1.netlify.app", position: "top-6 left-6" },
  { url: "https://europea-un-world-lfx-peace-eu-gov-int.netlify.app", position: "top-6 right-6" },
  { url: "https://hackathon.trustedorbitscodex.eu", position: "bottom-6 left-6" },
  { url: "https://peace.enterprise.government.trustedorbitscodex.eu/trustedtrustthrust", position: "bottom-6 right-6" },
];

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [message, setMessage] = useState("");
  const [msgColor, setMsgColor] = useState("");
  const [errors, setErrors] = useState({ user: false, pass: false });
  const [fadeOut, setFadeOut] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if already logged in
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) {
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", session.user.id);
        const isAdmin = roles?.some((r: any) => r.role === "admin");
        navigate(isAdmin ? "/admin" : "/info");
      }
    };
    
    supabase.auth.onAuthStateChange((event, session) => {
      if (session) {
        checkSession();
      }
    });
    
    checkSession();
  }, [navigate]);

  const handleLogin = async () => {
    setErrors({ user: false, pass: false });
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });

    if (error) {
      setMsgColor("text-destructive");
      setMessage("ZUGRIFF VERWEIGERT. " + error.message);
      setErrors({ user: true, pass: true });
      setLoading(false);
      return;
    }

    // Check admin role
    const { data: roles } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", data.user.id);

    const isAdmin = roles?.some((r: any) => r.role === "admin");

    setMsgColor("text-accent");
    setMessage(isAdmin ? "ZUGRIFF GEWÄHRT. Initialisiere Admin-Vault..." : "ZUGRIFF GEWÄHRT. Willkommen zurück...");
    setFadeOut(true);
    setTimeout(() => navigate(isAdmin ? "/admin" : "/info"), 1500);
    setLoading(false);
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background">
      <WarpBackground />
      <ShootingStars />

      {KOBOLD_LINKS.map((link, i) => (
        <a
          key={i}
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className={`absolute ${link.position} z-[10002] group`}
        >
          <img
            src={koboldImg}
            alt="Kobold Portal Link"
            className="w-16 h-16 md:w-20 md:h-20 object-contain drop-shadow-[0_0_15px_hsla(51,100%,50%,0.6)] transition-all duration-300 group-hover:scale-125 group-hover:drop-shadow-[0_0_30px_hsla(51,100%,50%,0.9)] animate-pulse"
          />
        </a>
      ))}

      <div className="relative z-[10001] flex items-center justify-center h-full w-full pointer-events-none">
        <div
          className={`pointer-events-auto p-8 md:p-12 max-w-[600px] w-[90%] text-center animate-float transition-opacity duration-[2s] ${fadeOut ? "opacity-0" : "opacity-100"}`}
        >
          <div className="badge-green mb-4">SECURITY LEVEL: MIHO</div>
          <h1 className="font-display text-[clamp(3rem,8vw,5rem)] metallic-text tracking-[10px] leading-none mb-2">
            LOGIN
          </h1>
          <p className="text-silver/80 tracking-[5px] text-xs uppercase mb-8 font-display">
            Crystal Warp Protocol
          </p>

          <div className="flex flex-col gap-5">
            <div className={`input-group-styled ${errors.user ? "error" : ""}`}>
              <label className="label-gold">E-Mail</label>
              <input
                type="email"
                placeholder="name@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-dark"
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>

            <div className={`input-group-styled ${errors.pass ? "error" : ""}`}>
              <label className="label-gold">Passcode</label>
              <input
                type="password"
                placeholder="••••••••"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                className="input-dark"
                onKeyDown={(e) => e.key === "Enter" && handleLogin()}
              />
            </div>

            <button onClick={handleLogin} className="btn-glow mt-2" disabled={loading}>
              {loading ? "Verifiziere..." : "Eintritt in den Vault"}
            </button>

            {message && (
              <p className={`text-sm tracking-wider ${msgColor} font-display`}>
                {message}
              </p>
            )}

            <p className="text-silver/50 text-xs italic mt-2">
              Wir sehen uns im All wieder.
            </p>

            <button
              onClick={() => navigate("/register")}
              className="text-gold/60 hover:text-gold text-xs tracking-[3px] uppercase transition-colors font-display mt-2"
            >
              → Registrierung anfordern
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;

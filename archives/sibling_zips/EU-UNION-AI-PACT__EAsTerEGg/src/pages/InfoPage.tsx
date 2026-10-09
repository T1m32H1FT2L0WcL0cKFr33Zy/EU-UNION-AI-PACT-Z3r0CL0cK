import { useEffect, useState } from "react";
import CrystalBackground from "@/components/CrystalBackground";
import ShootingStars from "@/components/ShootingStars";

const InfoPage = () => {
  const [countdown, setCountdown] = useState("Initialisiere...");

  useEffect(() => {
    const target = new Date("Dec 24, 2033 00:00:00").getTime();
    const interval = setInterval(() => {
      const diff = target - Date.now();
      const d = Math.floor(diff / (1000 * 60 * 60 * 24));
      const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const s = Math.floor((diff % (1000 * 60)) / 1000);
      setCountdown(`${d}T : ${h}S : ${m}M : ${s}S`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-background cursor-crosshair">
      <CrystalBackground />
      <ShootingStars />

      <div className="relative z-10 flex items-center justify-center h-full w-full p-5">
        <div className="glass-panel p-[clamp(20px,5vw,50px)] max-w-[950px] w-full animate-float flex flex-col items-center text-center">
          <div className="flex gap-2 flex-wrap justify-center mb-5 font-mono text-xs text-silver/50 tracking-[2px]">
            {["DE","EN","IT","ES","FR","JP","AR","HI","UR","FI","NL","PT","CA","AU","BE","CH"].map(l => (
              <span key={l}>{l}</span>
            ))}
          </div>

          <div className="badge-green mb-4">④ FRIEDENS-ZÄHLER AKTIV</div>

          <p className="text-silver/80 tracking-[6px] uppercase text-sm font-light mb-1">
            HackaTHon Corp. Presents
          </p>

          <h1 className="font-display text-[clamp(4rem,15vw,10rem)] font-black metallic-text tracking-[12px] leading-[0.9] mb-4">
            LCL
          </h1>

          <div className="mb-5">
            <p className="text-silver/60 text-xs tracking-[3px] uppercase mb-1">Global Partner:</p>
            <div className="inline-block px-4 py-1.5 rounded font-extrabold text-xs uppercase text-foreground"
              style={{ background: "var(--gradient-orange)" }}>
              Major League Hacking
            </div>
            <p className="text-accent text-sm tracking-[3px] uppercase font-bold mt-3 border-t border-accent/20 pt-3">
              MISSION: FÜR FRIEDEN | Technologische Demokratie
            </p>
          </div>

          <div className="font-mono text-[clamp(1.5rem,6vw,3rem)] text-gold my-5 tracking-wider"
            style={{ textShadow: "0 0 20px hsla(51,100%,50%,0.4)" }}>
            {countdown}
          </div>

          <a href="https://hackathon.trustedorbitscodex.eu/" className="btn-glow" target="_blank" rel="noopener">
            Download Dossier
          </a>

          <div className="mt-8 text-xs text-foreground/40 max-w-[700px] leading-relaxed tracking-wider">
            <span className="text-silver uppercase font-bold block mb-1">
              RECHTLICHER STATUS & REGISTRIERUNG:
            </span>
            Jede intellektuelle Leistung wird als <span className="text-gold">'Legacy'</span> versioniert und auf GitHub gesichert.
            <br />
            © 2026-2034 Powered by <span className="text-gold">Legacy Vault 100Hub</span>. Alle Rechte vorbehalten.
          </div>
        </div>
      </div>
    </div>
  );
};

export default InfoPage;

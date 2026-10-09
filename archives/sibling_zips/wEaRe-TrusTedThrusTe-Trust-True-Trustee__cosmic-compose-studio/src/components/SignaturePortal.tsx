import { useCallback } from "react";

export function SignaturePortal() {
  const goldGradient = "linear-gradient(110deg, #fcf6ba 0%, #bf953f 25%, #ffffff 50%, #bf953f 75%, #fcf6ba 100%)";
  const silverGradient = "linear-gradient(110deg, #e0e0e0 0%, #ffffff 25%, #b0b0b0 50%, #ffffff 75%, #e0e0e0 100%)";
  const rainbowGradient = "linear-gradient(90deg, #ff0000, #ffbb00, #00ff00, #00ffff, #0055ff, #aa00ff, #ff0000)";

  const metallicText = (gradient: string, extra?: React.CSSProperties): React.CSSProperties => ({
    background: gradient,
    backgroundSize: "200% auto",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    WebkitTextFillColor: "transparent",
    animation: "mirror-sweep 5s ease-in-out infinite",
    ...extra,
  });

  const rainbowText: React.CSSProperties = {
    background: rainbowGradient,
    backgroundSize: "200% auto",
    WebkitBackgroundClip: "text",
    backgroundClip: "text",
    color: "transparent",
    WebkitTextFillColor: "transparent",
    animation: "rainbow-scroll 5s linear infinite",
  };

  const links = [
    { href: "https://policy.governmententerprise.org/trustedtrustthrust", label: "Policy TrustedTrustThrust" },
    { href: "https://loginsiteauth.goodwelllikewisespell.info", label: "Login Auth Portal" },
    { href: "https://hackathon-sign.goodwelllikewisespell.info", label: "HackaThon EvenT" },
    { href: "https://technology.ag-thrust.cloud", label: "Technology Portal" },
    { href: "https://ai-tech-heritage-archive.likewise.live", label: "AI Tech Heritage Archive" },
  ];

  const handleExport = useCallback(() => {
    const html = generateSignatureHTML(links);
    const blob = new Blob([html], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "StarLightMovemenTz_Signature.html";
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  return (
    <div className="relative flex flex-col items-center" style={{ perspective: 1000 }}>
      <div className="relative flex justify-center items-center" style={{ width: 820, height: 820 }}>
        {/* Outer rainbow ring */}
        <div className="absolute rounded-full flex justify-center items-center overflow-hidden" style={{ width: 780, height: 780 }}>
          <div
            className="absolute rounded-full"
            style={{
              width: "150%",
              height: "150%",
              background: "conic-gradient(from 0deg, #ff0000 0%, #ffbb00 17%, #00ff00 33%, #00ffff 50%, #0055ff 67%, #aa00ff 83%, #ff0000 100%)",
              animation: "rotate-glow 15s linear infinite",
            }}
          />
          <div className="absolute rounded-full bg-deep-space z-[2]" style={{ width: "calc(100% - 12px)", height: "calc(100% - 12px)" }} />
        </div>

        {/* Mesh SVG */}
        <svg className="absolute inset-0 pointer-events-none z-[3]" viewBox="0 0 820 820">
          <g stroke="var(--gold-line)" strokeWidth="0.5">
            <line x1="410" y1="28" x2="410" y2="100" />
            <line x1="670" y1="148" x2="574" y2="246" />
            <line x1="792" y1="410" x2="696" y2="410" />
            <line x1="670" y1="670" x2="574" y2="574" />
            <line x1="410" y1="792" x2="410" y2="720" />
            <line x1="148" y1="670" x2="246" y2="574" />
            <line x1="28" y1="410" x2="124" y2="410" />
            <line x1="148" y1="148" x2="246" y2="246" />
          </g>
          <polygon points="410,28 670,148 792,410 670,670 410,792 148,670 28,410 148,148" fill="none" stroke="var(--mesh-line)" strokeWidth="1" />
          <g transform="translate(82,82)">
            <polygon points="164,0 492,0 656,328 492,656 164,656 0,328" fill="none" stroke="var(--gold-line)" strokeWidth="1" />
          </g>
          {/* Animated star decorations */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => {
            const r = 370;
            const x = 410 + r * Math.cos((angle * Math.PI) / 180);
            const y = 410 + r * Math.sin((angle * Math.PI) / 180);
            return (
              <text key={i} x={x} y={y} fill="#fcf6ba" fontSize="20" textAnchor="middle" dominantBaseline="middle" style={{ filter: "drop-shadow(0 0 8px #bf953f)" }}>
                <animate attributeName="opacity" values="0.4;1;0.4" dur={`${2 + i * 0.3}s`} repeatCount="indefinite" />
                ★
              </text>
            );
          })}
        </svg>

        {/* Hexagon content */}
        <div className="relative z-10 flex justify-center items-center" style={{ width: 680, height: 680 }}>
          {/* Hex corner stars */}
          {[
            { top: -14, left: "25%" },
            { top: -14, left: "75%" },
            { top: "50%", right: -14 },
            { bottom: -14, left: "75%" },
            { bottom: -14, left: "25%" },
            { top: "50%", left: -14 },
          ].map((pos, i) => (
            <span
              key={i}
              className="absolute text-2xl z-50"
              style={{
                ...pos,
                color: "#fcf6ba",
                filter: "drop-shadow(0 0 12px #bf953f)",
                animation: `glow-pulse ${2 + i * 0.4}s ease-in-out infinite`,
              }}
            >
              ★
            </span>
          ))}

          <div
            className="flex flex-col items-center justify-center p-8 w-full h-full"
            style={{ clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)", overflow: "visible" }}
          >
            {/* Top wreath */}
            <div className="relative w-[140px] h-[30px] flex justify-center mb-2">
              {[0, 18, 35, 50, 65, 82, 100].map((left, i) => {
                const bottom = [0, 45, 75, 95, 75, 45, 0][i];
                return (
                  <span key={i} className="absolute text-[8px]" style={{ left: `${left}%`, bottom: `${bottom}%`, color: "#fcf6ba", filter: "drop-shadow(0 0 4px #bf953f)", transform: "translateX(-50%)" }}>★</span>
                );
              })}
            </div>

            <div style={{ fontSize: 8, letterSpacing: 3, textTransform: "uppercase" as const, color: "rgba(255,255,255,0.6)", marginBottom: 3 }}>Official Reference</div>
            <div style={{ fontSize: 9, letterSpacing: 5, fontWeight: 900, textTransform: "uppercase" as const, color: "#fcf6ba", textShadow: "0 0 8px rgba(191,149,63,0.8)", marginBottom: 3 }}>
              Trademark: Hnoss <span style={{ fontSize: 7, opacity: 0.6, verticalAlign: "top" }}>® Registered</span>
            </div>

            <div style={{ fontSize: 9, background: "linear-gradient(90deg, rgba(191,149,63,0.85), rgba(0,0,0,0.9))", padding: "4px 14px", border: "1px solid #bf953f", borderRadius: 12, letterSpacing: 1.2, fontWeight: 800, textTransform: "uppercase" as const, marginBottom: 6, boxShadow: "0 0 10px rgba(191,149,63,0.4)", textAlign: "center" as const, lineHeight: 1.4, maxWidth: 300 }}>
              Official Corporation from<br />EU-UNION / NATO / Pentagon / UN
            </div>

            <div style={{ ...metallicText(silverGradient), fontSize: 9, fontWeight: 800, marginBottom: 4, letterSpacing: 1.5 }}>Humanitarian · Political · Spiritual · Defense</div>

            <h1
              style={{
                ...metallicText(goldGradient, { animation: "mirror-sweep 4s ease-in-out infinite" }),
                fontWeight: 900,
                fontSize: "clamp(1.4rem, 3.5vw, 1.9rem)",
                margin: 0,
                padding: "0 0 6px",
                filter: "drop-shadow(0 0 5px rgba(252,246,186,0.4))",
                letterSpacing: "0.02em",
                textAlign: "center",
              }}
            >
              sTarLighTsMoveMenTs
            </h1>

            <div style={{ borderTop: "1px solid #ff3333", borderBottom: "1px solid #ff3333", padding: "3px 24px", marginBottom: 6, display: "flex", justifyContent: "center", width: 320 }}>
              <span style={{ color: "#ff3333", fontSize: 10, fontWeight: 900, letterSpacing: 5, textAlign: "center" }}>EXPERT UNDER CIVIL LAW</span>
            </div>

            <div style={{ textAlign: "center", marginBottom: 5 }}>
              <span style={{ ...metallicText(silverGradient), fontSize: 14, letterSpacing: 12, fontWeight: 900 }}>Corp.</span>
              <div style={{ fontSize: 8, color: "#bf953f", letterSpacing: 2.5, marginTop: 2 }}>GLOBAL REFERENCE SYSTEMS — <span style={{ color: "white", opacity: 0.8 }}>Partnered</span></div>
            </div>

            {[
              { text: "NATO", sub: "(Strategic Defense Model)" },
              { text: "European Union", sub: "(Regulatory Governance Layer)" },
              { text: "Pentagon", sub: "(Operational Defense Structure)" },
              { text: "United Nations", sub: "(Global Coordination Layer)" },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center" style={{ marginBottom: 1 }}>
                <span style={{ ...metallicText(silverGradient), fontSize: 10, letterSpacing: 3 }}>
                  {item.text} <span style={{ color: "#d0d0d0", WebkitTextFillColor: "#d0d0d0", fontSize: 8, opacity: 0.9 }}>{item.sub}</span>
                </span>
              </div>
            ))}

            <div style={{ fontSize: 8, letterSpacing: 2.5, color: "#fcf6ba", fontWeight: 700, textTransform: "uppercase" as const, marginTop: 4, marginBottom: 4 }}>
              In collaboration — Conceptual alignment — Official Corporation
            </div>

            <span style={{ ...metallicText(goldGradient), fontSize: 9, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase" as const, lineHeight: 1.4, maxWidth: 440, textAlign: "center", display: "block", marginBottom: 5 }}>
              Grand Integrated Technocratic Global Distinguished<br />
              Operating Comprehensive National Power (CNP System)<br />
              Spectrum Golden Awareness
            </span>

            <div style={{ position: "relative", display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 4 }}>
              <div style={{ position: "absolute", height: "100%", width: "calc(100% + 24px)", border: "1px solid rgba(191,149,63,0.4)", transform: "skew(-15deg)", background: "rgba(191,149,63,0.08)" }} />
              <span style={{ ...metallicText(goldGradient), position: "relative", fontSize: 10, fontWeight: 900, letterSpacing: 2.5, textTransform: "uppercase" as const, padding: "3px 8px" }}>Global Strategic Architect</span>
            </div>

            {/* Data grid */}
            <div style={{ width: 420, borderTop: "1px solid rgba(191,149,63,0.3)", borderBottom: "1px solid rgba(191,149,63,0.3)", padding: "6px 0", marginBottom: 4 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <div style={{ textAlign: "left", width: "48%" }}>
                  <span style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase" as const, color: "#bf953f", display: "block" }}>D-U-N-S Registry</span>
                  <span style={{ ...rainbowText, fontSize: 11, fontFamily: "Courier New, monospace", fontWeight: 700 }}>315676980 | 317066336</span>
                </div>
                <div style={{ textAlign: "right", width: "48%" }}>
                  <span style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase" as const, color: "#bf953f", display: "block" }}>VAT ID & EU-Ref</span>
                  <span style={{ ...rainbowText, fontSize: 11, fontFamily: "Courier New, monospace", fontWeight: 700 }}>DE441892129 | EX2025D1218310</span>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <div style={{ textAlign: "left", width: "48%" }}>
                  <span style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase" as const, color: "#bf953f", display: "block" }}>UNGM & PIC</span>
                  <span style={{ ...rainbowText, fontSize: 11, fontFamily: "Courier New, monospace", fontWeight: 700 }}>1172700 | 873042778</span>
                </div>
                <div style={{ textAlign: "right", width: "48%" }}>
                  <span style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase" as const, color: "#bf953f", display: "block" }}>Swiss ID</span>
                  <span style={{ ...rainbowText, fontSize: 11, fontFamily: "Courier New, monospace", fontWeight: 700 }}>756.6199.0539.28</span>
                </div>
              </div>
              <div style={{ textAlign: "center", marginTop: 3 }}>
                <span style={{ fontSize: 8, letterSpacing: 2, textTransform: "uppercase" as const, color: "#bf953f", display: "block" }}>Global LEI System</span>
                <span style={{ ...rainbowText, fontSize: 12, fontFamily: "Courier New, monospace", fontWeight: 700 }}>894500GBJSIW8L6ET310</span>
              </div>
            </div>

            {/* Contact */}
            <div style={{ textAlign: "center", marginBottom: 4 }}>
              <span style={{ fontSize: 8, color: "rgba(255,255,255,0.6)", letterSpacing: 2, textTransform: "uppercase" as const, display: "block" }}>Secure Terminal Access</span>
              <a
                href="mailto:trustedorbitscodex@corporationpartner.governmententerprise.org"
                style={{ ...rainbowText, fontSize: "clamp(0.7rem, 2vw, 0.85rem)", fontWeight: 900, textDecoration: "underline", display: "block" }}
              >
                trustedorbitscodex@corporationpartner.governmententerprise.org
              </a>
              <span style={{ color: "#fcf6ba", letterSpacing: "0.2em", fontWeight: 900, fontSize: 12 }}>+49 1556 2233724</span>
            </div>

            {/* Links */}
            <div className="flex flex-wrap justify-center gap-[6px] max-w-[480px] z-[2]">
              {links.map((link, i) => (
                <a
                  key={i}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    fontSize: 9,
                    textTransform: "uppercase",
                    border: "1px solid rgba(191,149,63,0.5)",
                    padding: "4px 14px",
                    textDecoration: "none",
                    background: "rgba(0,0,0,0.6)",
                    fontWeight: 700,
                    borderRadius: 2,
                    textAlign: "center",
                    minWidth: 120,
                    color: "white",
                    transition: "all 0.2s ease",
                  }}
                  className="hover:bg-gold/30"
                >
                  {link.label}
                </a>
              ))}
            </div>

            {/* Footer */}
            <div style={{ textAlign: "center", paddingTop: 5, width: 420 }}>
              <div style={{ color: "#bf953f", fontWeight: 700, fontSize: 9, marginBottom: 3 }}>
                Auth Signature: <span style={{ color: "white", opacity: 0.9 }}>Daniel Pohl (HolyThreeKings)</span>
              </div>
              <div style={{ ...metallicText(silverGradient), fontSize: 7, marginBottom: 3, opacity: 0.8 }}>Humanitarian · Political · Spiritual · Defense</div>
              <div style={{ marginBottom: 4 }}>
                <span style={{ color: "#bf953f", fontWeight: 900, fontSize: 11, letterSpacing: 3 }}>HNOSS™ IDENTITY</span>
                <span style={{ color: "white", fontSize: 8, opacity: 0.5, marginLeft: 8 }}>© No Rights Waived.</span>
              </div>
              {/* Bottom wreath */}
              <div className="relative w-[130px] h-[20px] flex justify-center mx-auto">
                {[0, 16, 33, 50, 67, 84, 100].map((left, i) => {
                  const top = [0, 35, 65, 85, 65, 35, 0][i];
                  return (
                    <span key={i} className="absolute text-[7px]" style={{ left: `${left}%`, top: `${top}%`, color: "#fcf6ba", filter: "drop-shadow(0 0 4px #bf953f)", transform: "translateX(-50%)" }}>★</span>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Export Button */}
      <button
        onClick={handleExport}
        className="mt-8 mb-4 relative z-20 cursor-pointer"
        style={{
          background: "linear-gradient(110deg, #fcf6ba 0%, #bf953f 25%, #ffffff 50%, #bf953f 75%, #fcf6ba 100%)",
          backgroundSize: "200% auto",
          color: "#000819",
          fontWeight: 900,
          fontSize: 14,
          letterSpacing: 2,
          textTransform: "uppercase",
          padding: "12px 32px",
          border: "2px solid #bf953f",
          borderRadius: 8,
          boxShadow: "0 0 20px rgba(191,149,63,0.5), inset 0 0 10px rgba(252,246,186,0.3)",
          animation: "mirror-sweep 4s ease-in-out infinite",
          transition: "all 0.3s ease",
        }}
      >
        ★ Als HTML exportieren (Thunderbird) ★
      </button>
    </div>
  );
}

function generateSignatureHTML(links: { href: string; label: string }[]) {
  const linksHtml = links
    .map(
      (l) =>
        `<a href="${l.href}" target="_blank" style="font-size:10px;text-transform:uppercase;border:1px solid rgba(191,149,63,0.5);padding:5px 14px;text-decoration:none;background:rgba(0,0,0,0.6);font-weight:700;border-radius:2px;text-align:center;min-width:120px;display:inline-block;color:#ffffff;margin:3px;">${l.label}</a>`
    )
    .join("\n");

  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>StarLightMovemenTz Signature</title>
<style>
body{margin:0;padding:20px;background:#000819;color:#fff;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;text-align:center;}
.sig{max-width:600px;margin:0 auto;padding:20px;background:#000819;border:2px solid rgba(191,149,63,0.4);border-radius:8px;}
.gold{color:#bf953f;font-weight:900;}
.rainbow{background:linear-gradient(90deg,#ff0000,#ffbb00,#00ff00,#00ffff,#0055ff,#aa00ff,#ff0000);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:700;font-family:'Courier New',monospace;}
.gold-title{background:linear-gradient(110deg,#fcf6ba 0%,#bf953f 25%,#ffffff 50%,#bf953f 75%,#fcf6ba 100%);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:900;font-size:22px;letter-spacing:0.02em;margin:8px 0;}
.silver{background:linear-gradient(110deg,#e0e0e0 0%,#ffffff 25%,#b0b0b0 50%,#ffffff 75%,#e0e0e0 100%);background-size:200% auto;-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent;font-weight:800;}
.badge{font-size:10px;background:linear-gradient(90deg,rgba(191,149,63,0.85),rgba(0,0,0,0.9));padding:5px 14px;border:1px solid #bf953f;border-radius:12px;letter-spacing:1.2px;font-weight:800;text-transform:uppercase;display:inline-block;box-shadow:0 0 10px rgba(191,149,63,0.4);line-height:1.4;margin:6px 0;}
.red-bar{border-top:1px solid #ff3333;border-bottom:1px solid #ff3333;padding:4px 24px;margin:6px auto;display:inline-block;}
.red-bar span{color:#ff3333;font-size:11px;font-weight:900;letter-spacing:5px;}
.data-grid{max-width:480px;margin:6px auto;border-top:1px solid rgba(191,149,63,0.3);border-bottom:1px solid rgba(191,149,63,0.3);padding:8px 0;}
.data-row{display:flex;justify-content:space-between;margin-bottom:4px;}
.label{font-size:9px;letter-spacing:2px;text-transform:uppercase;color:#bf953f;display:block;}
.wreath{color:#fcf6ba;font-size:10px;letter-spacing:4px;display:block;margin:4px 0;}
.links{margin:8px 0;}
.footer{margin-top:8px;font-size:8px;}
.hierarchy{font-size:11px;letter-spacing:3px;margin:2px 0;}
.sub{color:#d0d0d0;font-size:9px;opacity:0.9;}
</style>
</head>
<body>
<div class="sig">
<div class="wreath">★ ★ ★ ★ ★ ★ ★</div>
<div style="font-size:9px;letter-spacing:3px;text-transform:uppercase;color:rgba(255,255,255,0.6);margin-bottom:4px;">Official Reference</div>
<div style="font-size:10px;letter-spacing:5px;font-weight:900;text-transform:uppercase;color:#fcf6ba;text-shadow:0 0 8px rgba(191,149,63,0.8);margin-bottom:4px;">Trademark: Hnoss <span style="font-size:7px;opacity:0.6;">® Registered</span></div>
<div class="badge">Official Corporation from<br>EU-UNION / NATO / Pentagon / UN</div>
<div class="silver" style="font-size:10px;margin:6px 0;">Humanitarian · Political · Spiritual · Defense</div>
<div class="gold-title">sTarLighTsMoveMenTs</div>
<div class="red-bar"><span>EXPERT UNDER CIVIL LAW</span></div>
<div class="silver" style="font-size:15px;letter-spacing:12px;font-weight:900;margin:6px 0;">Corp.</div>
<div style="font-size:9px;color:#bf953f;letter-spacing:2.5px;margin-bottom:4px;">GLOBAL REFERENCE SYSTEMS — <span style="color:white;opacity:0.8;">Partnered</span></div>
<div class="hierarchy"><span class="silver">NATO</span> <span class="sub">(Strategic Defense Model)</span></div>
<div class="hierarchy"><span class="silver">European Union</span> <span class="sub">(Regulatory Governance Layer)</span></div>
<div class="hierarchy"><span class="silver">Pentagon</span> <span class="sub">(Operational Defense Structure)</span></div>
<div class="hierarchy"><span class="silver">United Nations</span> <span class="sub">(Global Coordination Layer)</span></div>
<div style="font-size:8px;letter-spacing:2.5px;color:#fcf6ba;font-weight:700;text-transform:uppercase;margin:6px 0;">In collaboration — Conceptual alignment — Official Corporation</div>
<div style="font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;line-height:1.4;margin:6px 0;color:#bf953f;">Grand Integrated Technocratic Global Distinguished<br>Operating Comprehensive National Power (CNP System)<br>Spectrum Golden Awareness</div>
<div style="display:inline-block;border:1px solid rgba(191,149,63,0.4);transform:skew(-15deg);background:rgba(191,149,63,0.08);padding:4px 16px;margin:6px 0;">
<span style="display:inline-block;transform:skew(15deg);font-size:11px;font-weight:900;letter-spacing:2.5px;text-transform:uppercase;color:#bf953f;">Global Strategic Architect</span>
</div>
<div class="data-grid">
<div class="data-row"><div style="text-align:left;width:48%"><span class="label">D-U-N-S Registry</span><span class="rainbow" style="font-size:12px;">315676980 | 317066336</span></div><div style="text-align:right;width:48%"><span class="label">VAT ID &amp; EU-Ref</span><span class="rainbow" style="font-size:12px;">DE441892129 | EX2025D1218310</span></div></div>
<div class="data-row"><div style="text-align:left;width:48%"><span class="label">UNGM &amp; PIC</span><span class="rainbow" style="font-size:12px;">1172700 | 873042778</span></div><div style="text-align:right;width:48%"><span class="label">Swiss ID</span><span class="rainbow" style="font-size:12px;">756.6199.0539.28</span></div></div>
<div style="text-align:center;margin-top:4px;"><span class="label">Global LEI System</span><span class="rainbow" style="font-size:13px;">894500GBJSIW8L6ET310</span></div>
</div>
<div style="margin:8px 0;">
<div style="font-size:9px;color:rgba(255,255,255,0.6);letter-spacing:2px;text-transform:uppercase;">Secure Terminal Access</div>
<a href="mailto:trustedorbitscodex@corporationpartner.governmententerprise.org" class="rainbow" style="font-size:14px;font-weight:900;text-decoration:underline;display:block;margin:4px 0;">trustedorbitscodex@corporationpartner.governmententerprise.org</a>
<span style="color:#fcf6ba;letter-spacing:0.2em;font-weight:900;font-size:13px;">+49 1556 2233724</span>
</div>
<div class="links">
${linksHtml}
</div>
<div class="footer">
<div style="color:#bf953f;font-weight:700;font-size:10px;margin-bottom:3px;">Auth Signature: <span style="color:white;opacity:0.9;">Daniel Pohl (HolyThreeKings)</span></div>
<div class="silver" style="font-size:8px;margin-bottom:3px;opacity:0.8;">Humanitarian · Political · Spiritual · Defense</div>
<div style="margin-bottom:4px;"><span style="color:#bf953f;font-weight:900;font-size:12px;letter-spacing:3px;">HNOSS™ IDENTITY</span><span style="color:white;font-size:8px;opacity:0.5;margin-left:8px;">© No Rights Waived.</span></div>
<div class="wreath">★ ★ ★ ★ ★ ★ ★</div>
</div>
</div>
</body>
</html>`;
}
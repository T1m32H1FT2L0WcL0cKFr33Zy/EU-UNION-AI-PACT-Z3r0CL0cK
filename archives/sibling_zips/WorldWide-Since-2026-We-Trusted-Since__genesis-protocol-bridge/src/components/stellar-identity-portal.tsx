export function StellarIdentityPortal() {
  return (
    <div className="relative z-[5] flex items-center justify-center p-5" style={{ perspective: "1000px" }}>
      <div className="outer-orbit">
        <svg className="mesh-network-overlay" viewBox="0 0 800 800">
          <g stroke="var(--mesh-line)" strokeWidth="0.5">
            <line x1="400" y1="28" x2="400" y2="100" />
            <line x1="655" y1="145" x2="560" y2="240" />
            <line x1="772" y1="400" x2="680" y2="400" />
            <line x1="655" y1="655" x2="560" y2="560" />
            <line x1="400" y1="772" x2="400" y2="700" />
            <line x1="145" y1="655" x2="240" y2="560" />
            <line x1="28" y1="400" x2="120" y2="400" />
            <line x1="145" y1="145" x2="240" y2="240" />
          </g>
          <polygon
            points="400,28 655,145 772,400 655,655 400,772 145,655 28,400 145,145"
            fill="none"
            stroke="var(--mesh-line)"
            strokeWidth="1"
          />
          <g transform="translate(80, 80)">
            <polygon
              points="160,0 480,0 640,320 480,640 160,640 0,320"
              fill="none"
              stroke="rgba(191, 149, 63, 0.3)"
              strokeWidth="1"
            />
          </g>
        </svg>

        <div className="outer-circle-frame" />

        <div className="orbit-star s1">★</div>
        <div className="orbit-star s2">★</div>
        <div className="orbit-star s3">★</div>
        <div className="orbit-star s4">★</div>
        <div className="orbit-star s5">★</div>
        <div className="orbit-star s6">★</div>
        <div className="orbit-star s7">★</div>
        <div className="orbit-star s8">★</div>

        <div className="portal-hexagon-frame">
          <div className="hex-star hs1">★</div>
          <div className="hex-star hs2">★</div>
          <div className="hex-star hs3">★</div>
          <div className="hex-star hs4">★</div>
          <div className="hex-star hs5">★</div>
          <div className="hex-star hs6">★</div>

          <div className="hexagon-inner-bg">
            <div className="star-wreath" style={{ marginBottom: 2 }}>
              <span className="wreath-star" style={{ left: "0%", bottom: "0%" }}>★</span>
              <span className="wreath-star" style={{ left: "18%", bottom: "45%" }}>★</span>
              <span className="wreath-star" style={{ left: "35%", bottom: "75%" }}>★</span>
              <span className="wreath-star" style={{ left: "50%", bottom: "95%" }}>★</span>
              <span className="wreath-star" style={{ left: "65%", bottom: "75%" }}>★</span>
              <span className="wreath-star" style={{ left: "82%", bottom: "45%" }}>★</span>
              <span className="wreath-star" style={{ left: "100%", bottom: "0%" }}>★</span>
            </div>

            <div
              style={{
                fontSize: 7,
                color: "rgba(255,255,255,0.6)",
                letterSpacing: 3,
                textTransform: "uppercase",
                marginBottom: 2,
              }}
            >
              Official Reference
            </div>
            <div
              style={{
                fontSize: "clamp(7.5px, 2vw, 8px)",
                color: "#fcf6ba",
                letterSpacing: 5,
                fontWeight: 900,
                textTransform: "uppercase",
                marginBottom: 3,
                textShadow: "0 0 8px rgba(191, 149, 63, 0.8)",
              }}
            >
              Trademark: Hnoss{" "}
              <span style={{ fontSize: 6, opacity: 0.6, verticalAlign: "top" }}>® Registered</span>
            </div>

            <div
              style={{
                fontSize: "clamp(7.5px, 2vw, 8px)",
                color: "#ffffff",
                background:
                  "linear-gradient(90deg, rgba(191, 149, 63, 0.85), rgba(0, 0, 0, 0.9))",
                padding: "3px 12px",
                border: "1px solid #bf953f",
                borderRadius: 12,
                letterSpacing: 1.2,
                fontWeight: 800,
                textTransform: "uppercase",
                marginBottom: 6,
                boxShadow: "0 0 10px rgba(191, 149, 63, 0.4)",
                maxWidth: 280,
                textAlign: "center",
                lineHeight: 1.3,
              }}
            >
              Official Corporation from
              <br />
              EU-UNION / NATO / Pentagon / UN
            </div>

            <div
              className="metallic-silver"
              style={{
                fontSize: "clamp(6.2px, 1.6vw, 7.2px)",
                letterSpacing: 3,
                textTransform: "uppercase",
                fontWeight: 700,
                marginBottom: 4,
              }}
            >
              Humanitarian · Political · Spiritual · Defense
            </div>

            <h1
              className="metallic-gold"
              style={{
                fontWeight: 900,
                fontSize: "clamp(1.5rem, 4vw, 1.85rem)",
                margin: 0,
                padding: "0 0 8px 0",
                whiteSpace: "nowrap",
                letterSpacing: "0.02em",
                textAlign: "center",
              }}
            >
              sTarLighTsMoveMenTs
            </h1>

            <div
              style={{
                borderTop: "1px solid #ff3333",
                borderBottom: "1px solid #ff3333",
                padding: "2px 30px",
                marginBottom: 6,
                width: 320,
                display: "flex",
                justifyContent: "center",
              }}
            >
              <span
                style={{
                  color: "#ff3333",
                  fontSize: "clamp(8px, 2.2vw, 9px)",
                  fontWeight: 900,
                  letterSpacing: 5,
                  textAlign: "center",
                }}
              >
                EXPERT UNDER CIVIL LAW
              </span>
            </div>

            <div
              style={{
                marginBottom: 8,
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                width: "100%",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                <span
                  className="metallic-silver"
                  style={{
                    fontSize: "clamp(10px, 3vw, 11px)",
                    letterSpacing: 12,
                    fontWeight: 900,
                    textTransform: "uppercase",
                  }}
                >
                  Corp.
                </span>
                <div
                  style={{
                    fontSize: 6,
                    color: "#bf953f",
                    letterSpacing: 2,
                    margin: "2px 0",
                  }}
                >
                  GLOBAL REFERENCE SYSTEMS —{" "}
                  <span style={{ color: "white", opacity: 0.8 }}>Partnered</span>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 4,
                  marginTop: 2,
                }}
              >
                {[
                  ["NATO", "(Strategic Defense Model)"],
                  ["European Union", "(Regulatory Governance Layer)"],
                  ["Pentagon", "(Operational Defense Structure)"],
                  ["United Nations", "(Global Coordination Layer)"],
                ].map(([name, sub]) => (
                  <span
                    key={name}
                    className="metallic-silver"
                    style={{
                      fontSize: 8,
                      letterSpacing: 4,
                      textTransform: "uppercase",
                    }}
                  >
                    {name}{" "}
                    <span style={{ color: "#d0d0d0", fontSize: 7.2, opacity: 0.9, letterSpacing: 1 }}>
                      {sub}
                    </span>
                  </span>
                ))}

                <div
                  style={{
                    fontSize: "clamp(6px, 1.5vw, 6.5px)",
                    letterSpacing: 3,
                    color: "#fcf6ba",
                    fontWeight: 700,
                    textTransform: "uppercase",
                    marginTop: 4,
                  }}
                >
                  In collaboration — Conceptual alignment — Official Corporation
                </div>
              </div>

              <span
                className="metallic-gold"
                style={{
                  fontSize: "clamp(7.2px, 1.9vw, 7.5px)",
                  fontWeight: "bold",
                  letterSpacing: 1.1,
                  textTransform: "uppercase",
                  lineHeight: 1.3,
                  maxWidth: 420,
                  textAlign: "center",
                  margin: "6px auto 0",
                }}
              >
                Grand Integrated Technocratic Global Distinguished
                <br />
                Operating Comprehensive National Power (CNP System)
                <br />
                Spectrum Golden Awareness
              </span>

              <div
                style={{
                  marginTop: 6,
                  position: "relative",
                  width: "fit-content",
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <div
                  style={{
                    position: "absolute",
                    height: "100%",
                    width: "calc(100% + 30px)",
                    border: "1px solid rgba(191, 149, 63, 0.4)",
                    transform: "skew(-15deg)",
                    background: "rgba(191, 149, 63, 0.08)",
                  }}
                />
                <span
                  className="metallic-gold"
                  style={{
                    position: "relative",
                    fontSize: "clamp(8px, 2.2vw, 8.5px)",
                    fontWeight: 900,
                    letterSpacing: 2.5,
                    textTransform: "uppercase",
                    padding: "2px 8px",
                  }}
                >
                  Global Strategic Architect
                </span>
              </div>
            </div>

            <div
              style={{
                width: 400,
                margin: "4px 0",
                borderTop: "1px solid rgba(191, 149, 63, 0.3)",
                borderBottom: "1px solid rgba(191, 149, 63, 0.3)",
                padding: "6px 0",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <IdField label="D-U-N-S Registry" value="315676980 | 317066336" align="left" />
                <IdField label="VAT ID & EU-Ref" value="DE441892129 | EX2025D1218310" align="right" />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                <IdField label="UNGM & PIC" value="1172700 | 873042778" align="left" />
                <IdField label="Swiss ID" value="756.6199.0539.28" align="right" />
              </div>
              <div style={{ textAlign: "center", marginTop: 2 }}>
                <span
                  style={{
                    fontSize: 7,
                    letterSpacing: 2,
                    textTransform: "uppercase",
                    color: "#bf953f",
                    display: "block",
                  }}
                >
                  Global LEI System
                </span>
                <span
                  className="rainbow-glow"
                  style={{ fontSize: 10, fontFamily: "'Courier New', monospace", fontWeight: "bold" }}
                >
                  894500GBJSIW8L6ET310
                </span>
              </div>
            </div>

            <div style={{ margin: "3px 0", textAlign: "center", width: "100%" }}>
              <span
                style={{
                  fontSize: 7,
                  letterSpacing: 2,
                  textTransform: "uppercase",
                  color: "white",
                  opacity: 0.6,
                  display: "block",
                }}
              >
                Secure Terminal Access
              </span>
              <a
                href="mailto:government-enterprise@ag-thrust.cloud"
                className="rainbow-glow"
                style={{
                  fontSize: "clamp(1rem, 3vw, 1.15rem)",
                  fontWeight: 900,
                  textDecoration: "underline",
                  display: "block",
                }}
              >
                government-enterprise@ag-thrust.cloud
              </a>
              <span
                style={{
                  color: "#fcf6ba",
                  letterSpacing: "0.2em",
                  fontWeight: 900,
                  fontSize: 11,
                }}
              >
                +49 1556 2233724
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                maxWidth: 480,
                gap: 3,
              }}
            >
              <a href="http://peace.enterprise.government.trustedorbitscodex.eu/" target="_blank" rel="noreferrer" className="case-link">Policy TrustedTrustThrust</a>
              <a href="http://statesflowwishes.eu/" target="_blank" rel="noreferrer" className="case-link">CV by Daniel Pohl</a>
              <a href="https://hackathon.trustedorbitscodex.eu/" target="_blank" rel="noreferrer" className="case-link">HackaThon EvenT</a>
              <a href="https://corporation-portal.netlify.app/" target="_blank" rel="noreferrer" className="case-link">Corporation Portal</a>
              <a href="https://my.prod.frejaeid.com/id/XaWOXafGYs?src=2" target="_blank" rel="noreferrer" className="case-link">Schweden NATIONALE ID Card</a>
            </div>

            <div style={{ width: 400, paddingTop: 3, textAlign: "center" }}>
              <div style={{ color: "#bf953f", fontWeight: "bold", fontSize: 8, marginBottom: 2 }}>
                Auth Signature:{" "}
                <span style={{ color: "white", opacity: 0.9 }}>Daniel Pohl (HolyThreeKings)</span>
              </div>
              <div
                className="metallic-silver"
                style={{
                  fontSize: "clamp(6.2px, 1.6vw, 7.2px)",
                  letterSpacing: 3,
                  textTransform: "uppercase",
                  fontWeight: 700,
                  opacity: 0.8,
                }}
              >
                Humanitarian · Political · Spiritual · Defense
              </div>
              <div style={{ marginBottom: 4 }}>
                <span style={{ color: "#bf953f", fontWeight: 900, fontSize: 10, letterSpacing: 3 }}>
                  HNOSS™ IDENTITY
                </span>
                <span style={{ color: "white", fontSize: 7, opacity: 0.5, marginLeft: 8 }}>
                  © No Rights Waived.
                </span>
              </div>
              <div className="star-wreath" style={{ marginTop: 0, width: 160, height: 24 }}>
                <span className="wreath-star" style={{ left: "0%", top: "0%" }}>★</span>
                <span className="wreath-star" style={{ left: "16%", top: "35%" }}>★</span>
                <span className="wreath-star" style={{ left: "33%", top: "65%" }}>★</span>
                <span className="wreath-star" style={{ left: "50%", top: "85%" }}>★</span>
                <span className="wreath-star" style={{ left: "67%", top: "65%" }}>★</span>
                <span className="wreath-star" style={{ left: "84%", top: "35%" }}>★</span>
                <span className="wreath-star" style={{ left: "100%", top: "0%" }}>★</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function IdField({
  label,
  value,
  align,
}: {
  label: string;
  value: string;
  align: "left" | "right";
}) {
  return (
    <div style={{ textAlign: align, width: "45%" }}>
      <span
        style={{
          fontSize: 7,
          letterSpacing: 2,
          textTransform: "uppercase",
          color: "#bf953f",
          display: "block",
          marginBottom: 1,
        }}
      >
        {label}
      </span>
      <span
        className="rainbow-glow"
        style={{
          fontSize: "clamp(9px, 2.5vw, 10px)",
          fontFamily: "'Courier New', monospace",
          fontWeight: "bold",
        }}
      >
        {value}
      </span>
    </div>
  );
}
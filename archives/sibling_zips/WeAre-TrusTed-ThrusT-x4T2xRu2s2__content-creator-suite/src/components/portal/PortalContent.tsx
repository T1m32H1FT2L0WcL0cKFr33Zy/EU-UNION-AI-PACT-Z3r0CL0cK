import React from 'react';

const PortalContent: React.FC = () => {
  return (
    <div className="relative flex flex-col items-center" style={{ perspective: '1000px' }}>
      <div className="relative flex justify-center items-center" style={{ width: '820px', height: '820px', transform: 'scale(0.8)' }}>
        {/* Rotating Outer Ring */}
        <div className="absolute rounded-full flex justify-center items-center overflow-hidden" style={{ width: '780px', height: '780px' }}>
          <div 
            className="absolute rounded-full" 
            style={{ 
              width: '150%', 
              height: '150%', 
              background: 'conic-gradient(from 0deg, #ff0000 0%, #ffbb00 17%, #00ff00 33%, #00ffff 50%, #0055ff 67%, #aa00ff 83%, #ff0000 100%)',
              animation: 'rotate-glow 15s linear infinite'
            }} 
          />
          <div className="absolute rounded-full bg-deep-space z-[2]" style={{ width: 'calc(100% - 12px)', height: 'calc(100% - 12px)' }} />
        </div>

        {/* SVG Decorative Elements */}
        <svg className="absolute inset-0 pointer-events-none z-[3]" viewBox="0 0 820 820">
          <g stroke="var(--color-gold-line)" strokeWidth="0.5">
            <line x1="410" y1="28" x2="410" y2="100" />
            <line x1="670" y1="148" x2="574" y2="246" />
            <line x1="792" y1="410" x2="696" y2="410" />
            <line x1="670" y1="670" x2="574" y2="574" />
            <line x1="410" y1="792" x2="410" y2="720" />
            <line x1="148" y1="670" x2="246" y2="574" />
            <line x1="28" y1="410" x2="124" y2="410" />
            <line x1="148" y1="148" x2="246" y2="246" />
          </g>
          <polygon points="410,28 670,148 792,410 670,670 410,792 148,670 28,410 148,148" fill="none" stroke="var(--color-mesh-line)" strokeWidth="1" />
          
          <g transform="translate(82,82)">
            <polygon points="164,0 492,0 656,328 492,656 164,656 0,328" fill="none" stroke="var(--color-gold-line)" strokeWidth="1" />
          </g>

          {/* Pulsing Stars in SVG */}
          {[
            {x: 780, y: 410, dur: '2s'},
            {x: 671, y: 671, dur: '2.3s'},
            {x: 410, y: 780, dur: '2.6s'},
            {x: 148, y: 671, dur: '2.9s'},
            {x: 40, y: 410, dur: '3.2s'},
            {x: 148, y: 148, dur: '3.5s'},
            {x: 410, y: 40, dur: '3.8s'},
            {x: 671, y: 148, dur: '4.1s'},
          ].map((star, i) => (
            <text 
              key={i} 
              x={star.x} 
              y={star.y} 
              fill="#fcf6ba" 
              fontSize="20" 
              textAnchor="middle" 
              dominantBaseline="middle"
              style={{ filter: 'drop-shadow(0 0 8px #bf953f)' }}
            >
              <animate attributeName="opacity" values="0.4;1;0.4" dur={star.dur} repeatCount="indefinite" />
              ★
            </text>
          ))}
        </svg>

        {/* Inner Content Container */}
        <div className="relative z-10 flex justify-center items-center" style={{ width: '680px', height: '680px' }}>
          {/* Outer floating stars */}
          <span className="absolute text-2xl z-50 top-[-14px] left-[25%] animate-[glow-pulse_2s_infinite]">★</span>
          <span className="absolute text-2xl z-50 top-[-14px] left-[75%] animate-[glow-pulse_2.4s_infinite]">★</span>
          <span className="absolute text-2xl z-50 top-[50%] right-[-14px] animate-[glow-pulse_2.8s_infinite]">★</span>
          <span className="absolute text-2xl z-50 bottom-[-14px] left-[75%] animate-[glow-pulse_3.2s_infinite]">★</span>
          <span className="absolute text-2xl z-50 bottom-[-14px] left-[25%] animate-[glow-pulse_3.6s_infinite]">★</span>
          <span className="absolute text-2xl z-50 top-[50%] left-[-14px] animate-[glow-pulse_4s_infinite]">★</span>

          <div 
            className="flex flex-col items-center justify-center p-8 w-full h-full text-center"
            style={{ clipPath: 'polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)' }}
          >
            {/* Header stars arc */}
            <div className="relative w-[140px] h-[30px] flex justify-center mb-2">
              {[0, 18, 35, 50, 65, 82, 100].map((left, i) => {
                const height = 100 - Math.abs(50 - left) * 2;
                return (
                  <span 
                    key={i} 
                    className="absolute text-[8px] text-gold" 
                    style={{ 
                      left: `${left}%`, 
                      bottom: `${height}%`, 
                      filter: 'drop-shadow(0 0 4px #bf953f)',
                      transform: 'translateX(-50%)'
                    }}
                  >
                    ★
                  </span>
                )
              })}
            </div>

            <div className="text-[8px] tracking-[3px] uppercase text-white/60 mb-[3px]">Offizielle Referenz</div>
            <div className="text-[9px] tracking-[5px] font-black uppercase text-gold mb-[3px]" style={{ textShadow: '0 0 8px rgba(191,149,63,0.8)' }}>
              Marke: Hnoss <span className="text-[7px] opacity-60 align-top">® Registriert</span>
            </div>
            
            <div className="text-[9px] bg-gradient-to-r from-[rgba(191,149,63,0.85)] to-[rgba(0,0,0,0.9)] px-4 py-1 border border-[#bf953f] rounded-[12px] tracking-[1.2px] font-extrabold uppercase mb-1.5 shadow-[0_0_10px_rgba(191,149,63,0.4)] leading-relaxed max-w-[300px]">
              Offizielle Gesellschaft von<br />EU-UNION / NATO / Pentagon / UN
            </div>

            <div className="silver-text text-[9px] font-extrabold mb-1 tracking-[1.5px]">
              Humanitäre · Politische · Spirituelle · Verteidigung
            </div>

            <h1 className="gold-text font-black text-2xl md:text-3xl mb-1 tracking-wider filter drop-shadow-[0_0_5px_rgba(252,246,186,0.4)] uppercase">
              sTarLighTsMoveMenTs
            </h1>

            <div className="border-y border-[#ff3333] px-6 py-0.5 mb-1.5 w-[320px]">
              <span className="text-[#ff3333] text-[10px] font-black tracking-[5px]">EXPERTE FÜR ZIVILRECHT</span>
            </div>

            <div className="mb-0.5">
              <span className="silver-text text-sm tracking-[12px] font-black">Korps.</span>
              <div className="text-[8px] text-[#bf953f] tracking-[2.5px] mt-0.5">
                GLOBALE REFERENZSYSTEME — <span className="text-white opacity-80 font-normal">Partner</span>
              </div>
            </div>

            <div className="space-y-0.5 text-[10px] tracking-[3px] mb-2 uppercase">
              <div className="silver-text">NATO <span className="text-[8px] opacity-90">(Strategisches Verteidigungsmodell)</span></div>
              <div className="silver-text">Europäische Union <span className="text-[8px] opacity-90">(Regulatorische Governance-Ebene)</span></div>
              <div className="silver-text">Pentagon <span className="text-[8px] opacity-90">(Operative Verteidigungsstruktur)</span></div>
              <div className="silver-text">Vereinten Nationen <span className="text-[8px] opacity-90">(Globale Koordinierungsschicht)</span></div>
            </div>

            <div className="text-[8px] tracking-[2.5px] text-gold font-bold uppercase mb-1">
              In Zusammenarbeit — Konzeptionelle Ausrichtung — Offizielle Gesellschaft
            </div>

            <span className="gold-text text-[9px] font-bold tracking-[1.2px] uppercase leading-relaxed max-w-[440px] block mb-1">
              Grand Integrated Technocratic Global Distinguished<br />Betrieb einer umfassenden nationalen Stromversorgung (CNP-System)<br />Spektrum Goldenes Bewusstsein
            </span>

            <div className="relative flex justify-center items-center mb-1">
              <div className="absolute h-full w-[110%] border border-[#bf953f]/40 skew-x-[-15deg] bg-[#bf953f]/10" />
              <span className="gold-text relative text-[10px] font-black tracking-[2.5px] uppercase px-2 py-1">
                Globaler strategischer Architekt
              </span>
            </div>

            <div className="w-[420px] border-y border-[#bf953f]/30 py-1.5 mb-1 text-[11px] font-bold font-mono">
              <div className="flex justify-between mb-1">
                <div className="text-left w-[48%]">
                  <span className="text-[8px] tracking-widest uppercase text-[#bf953f] block">DUNS-Register</span>
                  <span className="rainbow-text">315676980 | 317066336</span>
                </div>
                <div className="text-right w-[48%]">
                  <span className="text-[8px] tracking-widest uppercase text-[#bf953f] block">VAT & EU REF</span>
                  <span className="rainbow-text">DE441892129 | EX2025D1218310</span>
                </div>
              </div>
              <div className="flex justify-between mb-1">
                <div className="text-left w-[48%]">
                  <span className="text-[8px] tracking-widest uppercase text-[#bf953f] block">UNGM & PIC</span>
                  <span className="rainbow-text">1172700 | 873042778</span>
                </div>
                <div className="text-right w-[48%]">
                  <span className="text-[8px] tracking-widest uppercase text-[#bf953f] block">Swiss ID</span>
                  <span className="rainbow-text">756.6199.0539.28</span>
                </div>
              </div>
              <div className="text-center mt-1">
                <span className="text-[8px] tracking-widest uppercase text-[#bf953f] block">Global LEI-System</span>
                <span className="rainbow-text text-xs">894500GBJSIW8L6ET310</span>
              </div>
            </div>

            <div className="text-center mb-1">
              <span className="text-[8px] text-white/60 tracking-widest uppercase block">Sicherer Terminalzugriff</span>
              <a href="mailto:trustedorbitscodex@corporationpartner.governmententerprise.org" className="rainbow-text text-[10px] font-black underline block">
                trustedorbitscodex@corporationpartner.governmententerprise.org
              </a>
              <span className="text-gold tracking-[0.2em] font-black text-sm">+49 1556 2233724</span>
            </div>

            <div className="flex flex-wrap justify-center gap-1.5 max-w-[480px] z-[2] mt-1">
              {[
                { label: "Richtlinie TrustedTrustThrust", url: "https://policy.governmententerprise.org/trustedtrustthrust" },
                { label: "Login Auth Portal", url: "https://loginsiteauth.goodwelllikewisespell.info/" },
                { label: "HackaThon EvenT", url: "https://hackathon-sign.goodwelllikewisespell.info/" },
                { label: "Technologieportal", url: "https://technology.ag-thrust.cloud/" },
                { label: "AI Tech Heritage Archiv", url: "https://ai-tech-heritage-archive.likewise.live/" }
              ].map((link, i) => (
                <a 
                  key={i} 
                  href={link.url} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-[9px] uppercase border border-[#bf953f]/50 px-3 py-1 bg-black/60 font-bold rounded-sm text-center min-w-[100px] text-white hover:bg-gold/30 transition-all duration-200"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="text-center pt-1.5 w-[420px]">
              <div className="text-[#bf953f] font-bold text-[9px] mb-1">Auth-Signatur: <span className="text-white opacity-90">Daniel Pohl (Heilige Drei Könige)</span></div>
              <div className="silver-text text-[7px] mb-1 opacity-80 uppercase">Humanitäre · Politische · Spirituelle · Verteidigung</div>
              <div className="mb-1">
                <span className="text-[#bf953f] font-black text-[11px] tracking-[3px]">HNOSS™ IDENTITÄT</span>
                <span className="text-white text-[8px] opacity-50 ml-2">© Keine Rechte verzichtet.</span>
              </div>
              
              {/* Footer stars arc */}
              <div className="relative w-[130px] h-[20px] flex justify-center mx-auto">
                {[0, 16, 33, 50, 67, 84, 100].map((left, i) => {
                  const height = Math.abs(50 - left) * 1.5;
                  return (
                    <span 
                      key={i} 
                      className="absolute text-[7px] text-gold" 
                      style={{ 
                        left: `${left}%`, 
                        top: `${height}%`, 
                        filter: 'drop-shadow(0 0 4px #bf953f)',
                        transform: 'translateX(-50%)'
                      }}
                    >
                      ★
                    </span>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PortalContent;

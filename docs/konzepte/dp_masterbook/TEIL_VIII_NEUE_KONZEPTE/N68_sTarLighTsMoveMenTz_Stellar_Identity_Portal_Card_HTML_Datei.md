# sTarLighTsMoveMenTz - Stellar__ Identity Portal Card HTML-Datei

**Quelle:** sTarLighTsMoveMenTz - Stellar__ Identity Portal Card HTML-Datei.html · **Umfang:** 1,843 Wörter · **Original:** 25,353 B · **Duplikate:** 2

---

<!DOCTYPE html>
<html lang="de">
<head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>StarLightMovemenTz - Stellar Identity Portal</title>
    <style>
        :root {
            --deep-space-blue: #000819;
            --gold-mirror-shine: linear-gradient(
                110deg,
                #fcf6ba 0%,
                #bf953f 25%,
                #ffffff 50%,
                #bf953f 75%,
                #fcf6ba 100%
            );
            --silver-mirror-shine: linear-gradient(
                110deg,
                #e0e0e0 0%,
                #ffffff 25%,
                #b0b0b0 50%,
                #ffffff 75%,
                #e0e0e0 100%
            );
            --rainbow-gradient: linear-gradient(90deg, #ff0000, #ffbb00, #00ff00, #00ffff, #0055ff, #aa00ff, #ff0000);
            --gold-line: rgba(191, 149, 63, 0.25);
            --mesh-line: rgba(191, 149, 63, 0.12);
        }

        * {
            box-sizing: border-box;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
        }

        body {
            margin: 0;
            padding: 0;
            background-color: var(--deep-space-blue);
            color: #ffffff;
            font-family: 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
            display: flex;
            justify-content: center;
            align-items: center;
            min-height: 100vh;
            overflow-x: hidden;
            overflow-y: auto;
        }

        .ambient-bg {
            position: fixed;
            top: 0; left: 0; width: 100%; height: 100%;
            z-index: 0;
            background: radial-gradient(circle at center, #001a4d 0%, #000819 100%);
        }

        .portal-wrapper {
            position: relative;
            z-index: 5;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
            backface-visibility: hidden;
            perspective: 1000px;
        }

        .outer-orbit {
            position: relative;
            width: 800px;
            height: 800px;
            display: flex;
            justify-content: center;
            align-items: center;
            transform-origin: center center;
            transition: transform 0.3s ease;
            will-change: transform;
        }

        @media (max-width: 820px) { .outer-orbit { transform: scale(0.85); } }
        @media (max-width: 700px) { .outer-orbit { transform: scale(0.7); } }
        @media (max-width: 550px) { .outer-orbit { transform: scale(0.5); } }
        @media (max-height: 820px) { .outer-orbit { transform: scale(0.8); } }

        .outer-circle-frame {
            position: absolute;
            width: 760px;
            height: 760px;
            border-radius: 50%;
            z-index: 1;
            display: flex;
            justify-content: center;
            align-items: center;
            overflow: hidden;
        }

        .outer-circle-frame::before {
            content: '';
            position: absolute;
            width: 150%;
            height: 150%;
            border-radius: 50%;
            background: conic-gradient(from 0deg, #ff0000 0%, #ffbb00 17%, #00ff00 33%, #00ffff 50%, #0055ff 67%, #aa00ff 83%, #ff0000 100%);
            animation: rotate-glow 15s linear infinite;
            will-change: transform;
        }

        .outer-circle-frame::after {
            content: '';
            position: absolute;
            width: calc(100% - 10px);
            height: calc(100% - 10px);
            background: var(--deep-space-blue);
            border-radius: 50%;
            z-index: 2;
        }

        .mesh-network-overlay {
            position: absolute;
            top: 0; left: 0;
            width: 100%; height: 100%;
            z-index: 3;
            pointer-events: none;
        }

        .orbit-star {
            position: absolute;
            color: #fcf6ba;
            font-size: 24px;
            z-index: 50;
            filter: drop-shadow(0 0 10px #bf953f);
            width: 30px; height: 30px;
            text-align: center;
        }

        .s1 { top: 10px; left: 50%; transform: translateX(-50%); }
        .s2 { top: 115px; right: 115px; }
        .s3 { top: 50%; right: 10px; transform: translateY(-50%); }
        .s4 { bottom: 115px; right: 115px; }
        .s5 { bottom: 10px; left: 50%; transform: translateX(-50%); }
        .s6 { bottom: 115px; left: 115px; }
        .s7 { top: 50%; left: 10px; transform: translateY(-50%); }
        .s8 { top: 115px; left: 115px; }

        .portal-hexagon-frame {
            position: relative;
            width: 640px;
            height: 640px;
            z-index: 10;
            display: flex;
            justify-content: center;
            align-items: center;
        }

        .hexagon-inner-bg {
            width: 100%;
            height: 100%;
            background: transparent;
            clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
            display: flex; flex-direction: column; align-items: center; justify-content: center;
            position: relative;
            padding: 40px;
        }

        .hex-star {
            position: absolute;
            color: #fcf6ba;
            font-size: 36px;
            z-index: 100;
            filter: drop-shadow(0 0 15px #bf953f);
            line-height: 1;
        }
        .hs1 { top: -18px; left: 25%; transform: translateX(-50%); }
        .hs2 { top: -18px; left: 75%; transform: translateX(-50%); }
        .hs3 { top: 50%; right: -18px; transform: translate(50%, -50%); }
        .hs4 { bottom: -18px; left: 75%; transform: translateX(-50%); }
        .hs5 { bottom: -18px; left: 25%; transform: translateX(-50%); }
        .hs6 { top: 50%; left: -18px; transform: translate(-50%, -50%); }

        @keyframes rotate-glow {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }

        .metallic-gold-title, .metallic-silver-text, .metallic-gold-small, .rainbow-glow-text {
            display: inline-block;
            -webkit-background-clip: text !important;
            background-clip: text !important;
            color: transparent !important;
            will-change: background-position;
            -webkit-text-fill-color: transparent;
        }

        .sub-info-text {
            color: #d0d0d0 !important;
            -webkit-text-fill-color: #d0d0d0 !important;
            font-size: clamp(7px, 1.8vw, 8px) !important;
            opacity: 0.9 !important;
            letter-spacing: 1px;
        }

        .metallic-gold-title {
            background: var(--gold-mirror-shine);
            background-size: 200% auto;
            font-weight: 900;
            font-size: clamp(1.5rem, 4vw, 1.85rem);
            margin: 0;
            padding: 0px 0 8px 0;
            filter: drop-shadow(0 0 5px rgba(252, 246, 186, 0.4));
            white-space: nowrap;
            letter-spacing: 0.02em;
            z-index: 5;
            text-align: center;
            width: 100%;
            max-width: 480px;
            animation: mirror-sweep 4s ease-in-out infinite;
        }

        .metallic-silver-text {
            background: var(--silver-mirror-shine);
            background-size: 200% auto;
            font-weight: 800;
            filter: drop-shadow(0 0 3px rgba(255, 255, 255, 0.3));
            animation: mirror-sweep 6s ease-in-out infinite;
        }

        .metallic-gold-small {
            background: var(--gold-mirror-shine);
            background-size: 200% auto;
            filter: drop-shadow(0 0 2px rgba(191, 149, 63, 0.3));
            animation: mirror-sweep 5s ease-in-out infinite;
        }

        @keyframes mirror-sweep {
            0% { background-position: 0% center; }
            100% { background-position: 200% center; }
        }

        .rainbow-glow-text {
            background: var(--rainbow-gradient);
            background-size: 200% auto;
            animation: rainbow-scroll 5s linear infinite;
        }

        @keyframes rainbow-scroll {
            0% { background-position: 0% center; }
            100% { background-position: 200% center; }
        }

        .fixed-data-grid {
            width: 400px;
            margin: 4px 0;
            border-top: 1px solid rgba(191, 149, 63, 0.3);
            border-bottom: 1px solid rgba(191, 149, 63, 0.3);
            padding: 6px 0;
        }

        .data-row { display: flex; justify-content: space-between; margin-bottom: 3px; }
        .label { font-size: 7px; letter-spacing: 2px; text-transform: uppercase; color: #bf953f; margin-bottom: 1px; display: block; }
        .value { font-size: clamp(9px, 2.5vw, 10px); font-family: 'Courier New', monospace; font-weight: bold; }

        .case-link {
            font-size: clamp(7.5px, 2vw, 8px);
            text-transform: uppercase;
            color: #ffffff;
            border: 1px solid rgba(191, 149, 63, 0.5);
            padding: 4px 12px;
            margin: 2px;
            text-decoration: none;
            background: rgba(0, 0, 0, 0.6);
            font-weight: 700;
            border-radius: 2px;
            transition: all 0.2s ease;
            text-align: center;
            min-width: 130px;
            display: inline-block;
        }

        .case-link:hover {
            background: rgba(191, 149, 63, 0.3);
            border-color: #fcf6ba;
            transform: translateY(-1px);
        }

        /* Improved Wreath Density & Vertical Tiering */
        .star-wreath {
            position: relative;
            width: 140px;
            height: 32px; /* Increased height for vertical tiering */
            display: flex;
            justify-content: center;
            margin: 0 auto;
        }
        .wreath-star {
            position: absolute;
            color: #fcf6ba;
            font-size: 9px;
            filter: drop-shadow(0 0 4px #bf953f);
            transform: translateX(-50%);
        }

        .footer-section {
            width: 400px;
            padding-top: 3px;
            text-align: center;
        }

        .text-xl {font-size: clamp(1rem, 3vw, 1.15rem); line-height: 1.5rem;}
        .font-black {font-weight: 900;}
        .underline {text-decoration-line: underline;}
        .block {display: block;}

        .official-reference {
            font-size: 7px;
            color: rgba(255, 255, 255, 0.6);
            letter-spacing: 3px;
            text-transform: uppercase;
            margin-bottom: 2px;
            font-weight: 400;
        }

        .trademark-tag {
            font-size: clamp(7.5px, 2vw, 8px);
            color: #fcf6ba;
            letter-spacing: 5px;
            font-weight: 900;
            text-transform: uppercase;
            margin-top: 0px;
            margin-bottom: 3px;
            z-index: 6;
            text-shadow: 0 0 8px rgba(191, 149, 63, 0.8);
        }

        .official-status-badge {
            font-size: clamp(7.5px, 2vw, 8px);
            color: #ffffff;
            background: linear-gradient(90deg, rgba(191, 149, 63, 0.85), rgba(0, 0, 0, 0.9));
            padding: 3px 12px;
            border: 1px solid #bf953f;
            border-radius: 12px;
            letter-spacing: 1.2px;
            font-weight: 800;
            text-transform: uppercase;
            margin-bottom: 6px;
            box-shadow: 0 0 10px rgba(191, 149, 63, 0.4);
            max-width: 280px;
            text-align: center;
            line-height: 1.3;
        }

        .hierarchy-item {
            display: flex;
            flex-direction: column;
            align-items: center;
            margin: 2px 0;
            width: 100%;
        }

        .hierarchy-text {
            text-transform: uppercase;
            white-space: nowrap;
            letter-spacing: clamp(3px, 2vw, 4px);
        }

        .framework-text {
            font-size: clamp(6px, 1.5vw, 7px);
            letter-spacing: 3px;
            text-transform: uppercase;
            font-weight: 700;
            margin: 2px 0;
        }
    </style>
</head>
<body>

    <div class="ambient-bg"></div>

    <div class="portal-wrapper">
        <div class="outer-orbit">
            <svg class="mesh-network-overlay" viewBox="0 0 800 800">
                <g stroke="var(--mesh-line)" stroke-width="0.5">
                    <line x1="400" y1="28" x2="400" y2="100"></line>
                    <line x1="655" y1="145" x2="560" y2="240"></line>
                    <line x1="772" y1="400" x2="680" y2="400"></line>
                    <line x1="655" y1="655" x2="560" y2="560"></line>
                    <line x1="400" y1="772" x2="400" y2="700"></line>
                    <line x1="145" y1="655" x2="240" y2="560"></line>
                    <line x1="28" y1="400" x2="120" y2="400"></line>
                    <line x1="145" y1="145" x2="240" y2="240"></line>
                </g>
                <polygon points="400,28 655,145 772,400 655,655 400,772 145,655 28,400 145,145" fill="none" stroke="var(--mesh-line)" stroke-width="1"></polygon>
                <g transform="translate(80, 80)">
                    <polygon points="160,0 480,0 640,320 480,640 160,640 0,320" fill="none" stroke="rgba(191, 149, 63, 0.3)" stroke-width="1"></polygon>
                </g>
            </svg>

            <div class="outer-circle-frame"></div>

            <div class="orbit-star s1">★</div><div class="orbit-star s2">★</div>
            <div class="orbit-star s3">★</div><div class="orbit-star s4">★</div>
            <div class="orbit-star s5">★</div><div class="orbit-star s6">★</div>
            <div class="orbit-star s7">★</div><div class="orbit-star s8">★</div>

            <div class="portal-hexagon-frame">
                <div class="hex-star hs1">★</div><div class="hex-star hs2">★</div>
                <div class="hex-star hs3">★</div><div class="hex-star hs4">★</div>
                <div class="hex-star hs5">★</div><div class="hex-star hs6">★</div>

                <div class="hexagon-inner-bg">

                    <!-- Top Wreath: Enhanced Vertical Tiers & Tight Spacing -->
                    <div class="star-wreath" style="margin-bottom: 2px;">
                        <span class="wreath-star" style="left: 0%; bottom: 0%;">★</span>
                        <span class="wreath-star" style="left: 18%; bottom: 45%;">★</span>
                        <span class="wreath-star" style="left: 35%; bottom: 75%;">★</span>
                        <span class="wreath-star" style="left: 50%; bottom: 95%;">★</span>
                        <span class="wreath-star" style="left: 65%; bottom: 75%;">★</span>
                        <span class="wreath-star" style="left: 82%; bottom: 45%;">★</span>
                        <span class="wreath-star" style="left: 100%; bottom: 0%;">★</span>
                    </div>

                    <div class="official-reference">Official Reference</div>
                    <div class="trademark-tag">Trademark: Hnoss <span style="font-size: 6px; opacity: 0.6; vertical-align: top;">® Registered</span></div>

                    <div class="official-status-badge">
                        Official Corporation from<br>
                        EU-UNION / NATO / Pentagon / UN
                    </div>

                    <div class="framework-text metallic-silver-text" style="margin-bottom: 4px;">Humanitarian · Political · Spiritual · Defense</div>

                    <h1 class="metallic-gold-title">sTarLighTsMoveMenTs</h1>

                    <div style="border-top: 1px solid #ff3333; border-bottom: 1px solid #ff3333; padding: 2px 30px; margin-bottom: 6px; z-index: 2; display: flex; justify-content: center; width: 320px;">
                        <span style="color: #ff3333; font-size: 9px; font-weight: 900; letter-spacing: 5px; text-align: center;">EXPERT UNDER CIVIL LAW</span>
                    </div>

                    <div style="margin-bottom: 8px; text-align: center; display: flex; flex-direction: column; align-items: center; width: 100%; z-index: 2;">
                        <div class="hierarchy-item">
                            <span class="hierarchy-text metallic-silver-text" style="font-size: 11px; letter-spacing: 12px; font-weight: 900;">Corp.</span>
                            <div style="font-size: 6px; color: #bf953f; letter-spacing: 2px; margin: 2px 0;">GLOBAL REFERENCE SYSTEMS — <span style="color: white; opacity: 0.8;">Partnered</span></div>
                        </div>

                        <div style="display: flex; flex-direction: column; align-items: center; gap: 4px; width: 100%; margin-top: 2px;">
                            <div class="hierarchy-item">
                                <span class="label" style="font-size: 5.5px; opacity: 0.7;">Reference Framework:</span>
                                <span class="hierarchy-text metallic-silver-text" style="font-size: 8px; letter-spacing: 4px;">NATO <span class="sub-info-text">(Strategic Defense Model)</span></span>
                            </div>
                            <div class="hierarchy-item">
                                <span class="hierarchy-text metallic-silver-text" style="font-size: 8px; letter-spacing: 4px;">European Union <span class="sub-info-text">(Regulatory Governance Layer)</span></span>
                            </div>
                            <div class="hierarchy-item">
                                <span class="hierarchy-text metallic-silver-text" style="font-size: 8px; letter-spacing: 4px;">Pentagon <span class="sub-info-text">(Operational Defense Structure)</span></span>
                            </div>
                            <div class="hierarchy-item">
                                <span class="hierarchy-text metallic-silver-text" style="font-size: 8px; letter-spacing: 4px;">United Nations <span class="sub-info-text">(Global Coordination Layer)</span></span>
                            </div>

                            <div style="margin-top: 4px; display: flex; flex-direction: column; gap: 2px; align-items: center;">
                                <div style="font-size: 6.5px; letter-spacing: 3px; color: #fcf6ba; font-weight: 700; text-transform: uppercase;">
                                    In collaboration — Conceptual alignment — Official Corporation
                                </div>
                            </div>
                        </div>

                        <span class="metallic-gold-small" style="font-size: 7.5px; font-weight: bold; letter-spacing: 1.1px; text-transform: uppercase; line-height: 1.3; max-width: 420px; text-align: center; display: block; margin: 6px auto 0 auto;">
                            Grand Integrated Technocratic Global Distinguished<br>
                            Operating Comprehensive National Power (CNP System)<br>
                            Spectrum Golden Awareness
                        </span>

                        <div style="margin-top: 6px; position: relative; width: fit-content; display: flex; justify-content: center; align-items: center;">
                            <div style="position: absolute; height: 100%; width: calc(100% + 30px); border: 1px solid rgba(191, 149, 63, 0.4); transform: skew(-15deg); background: rgba(191, 149, 63, 0.08);"></div>
                            <span class="metallic-gold-small" style="position: relative; font-size: 8.5px; font-weight: 900; letter-spacing: 2.5px; text-transform: uppercase; padding: 2px 8px;">
                                Global Strategic Architect
                            </span>
                        </div>
                    </div>

                    <div class="fixed-data-grid">
                        <div class="data-row">
                            <div style="text-align: left; width: 45%;">
                                <span class="label">D-U-N-S Registry</span>
                                <span class="value rainbow-glow-text">315676980 | 317066336</span>
                            </div>
                            <div style="text-align: right; width: 45%;">
                                <span class="label">VAT ID &amp; EU-Ref</span>
                                <span class="value rainbow-glow-text">DE441892129 | EX2025D1218310</span>
                            </div>
                        </div>
                        <div class="data-row">
                            <div style="text-align: left; width: 45%;">
                                <span class="label">UNGM &amp; PIC</span>
                                <span class="value rainbow-glow-text">1172700 | 873042778</span>
                            </div>
                            <div style="text-align: right; width: 45%;">
                                <span class="label">Swiss ID</span>
                                <span class="value rainbow-glow-text">756.6199.0539.28</span>
                            </div>
                        </div>
                        <div style="text-align: center; margin-top: 2px; width: 100%;">
                            <span class="label">Global LEI System</span>
                            <span class="value rainbow-glow-text" style="font-size: 10px;">894500GBJSIW8L6ET310</span>
                        </div>
                    </div>

                    <div style="margin: 3px 0; text-align: center; width: 100%;">
                        <span class="label" style="color: white; opacity: 0.6;">Secure Terminal Access</span>
                        <a href="mailto:government-enterprise@ag-thrust.cloud" class="rainbow-glow-text text-xl underline font-black block">government-enterprise@ag-thrust.cloud</a>
                        <span style="color: #fcf6ba; letter-spacing: 0.2em; font-weight: 900; font-size: 11px;">+49 1556 2233724</span>
                    </div>

                    <div style="display: flex; flex-wrap: wrap; justify-content: center; max-width: 480px; z-index: 2; gap: 3px;">
                        <a href="http://peace.enterprise.government.trustedorbitscodex.eu/" target="_blank" class="case-link">Policy TrustedTrustThrust</a>
                        <a href="http://statesflowwishes.eu/" target="_blank" class="case-link">CV by Daniel Pohl</a>
                        <a href="https://hackathon.trustedorbitscodex.eu/" target="_blank" class="case-link">HackaThon EvenT</a>
                        <a href="https://corporation-portal.netlify.app/" target="_blank" class="case-link">Corporation Portal</a>
                        <a href="https://my.prod.frejaeid.com/id/XaWOXafGYs?src=2" target="_blank" class="case-link">Schweden NATIONALE ID Card</a>
                    </div>

                    <div class="footer-section">
                        <div style="color: #bf953f; font-weight: bold; font-size: 8px; margin-bottom: 2px;">
                            Auth Signature: <span style="color: white; opacity: 0.9;">Daniel Pohl (HolyThreeKings)</span>
                        </div>
                        <div class="framework-text metallic-silver-text" style="font-size: 6px; margin-bottom: 3px; opacity: 0.8;">Humanitarian · Political · Spiritual · Defense</div>
                        <div style="margin-bottom: 4px;">
                            <span style="color: #bf953f; font-weight: 900; font-size: 10px; letter-spacing: 3px;">HNOSS™ IDENTITY</span>
                            <span style="color: white; font-size: 7px; opacity: 0.5; margin-left: 8px;">© No Rights Waived.</span>
                        </div>

                        <!-- Bottom Wreath: Maintained for Grounding -->
                        <div class="star-wreath" style="margin-top: 0px; width: 160px; height: 24px;">
                            <span class="wreath-star" style="left: 0%; top: 0%;">★</span>
                            <span class="wreath-star" style="left: 16%; top: 35%;">★</span>
                            <span class="wreath-star" style="left: 33%; top: 65%;">★</span>
                            <span class="wreath-star" style="left: 50%; top: 85%;">★</span>
                            <span class="wreath-star" style="left: 67%; top: 65%;">★</span>
                            <span class="wreath-star" style="left: 84%; top: 35%;">★</span>
                            <span class="wreath-star" style="left: 100%; top: 0%;">★</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</body>
</html>

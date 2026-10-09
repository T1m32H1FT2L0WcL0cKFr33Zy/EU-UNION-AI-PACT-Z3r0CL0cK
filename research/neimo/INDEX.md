# neimo. Knowledge Base — Complete Content Index

Source: neimo. MCP server (k-ID) · endpoint `https://mcp.neimo.ai/api/mcp` · retrieved 2026-10-09

Coverage: **202 markets** (country) · **127 US state/federal laws** (state) · 16 sections · 61 pre-computed metrics · **multi-level governance** (country → state → city → municipality)


## 1. Tools (17)

| Tool | Purpose | Required args |
|---|---|---|
| `lookup_regulation` | Lookup Regulation | market, domain |
| `compare_regulations` | Compare Regulations Across Markets | markets, domain |
| `discover_sections` | Discover Available Sections for a Market | market |
| `market_profile` | Full Market Regulatory Profile | market |
| `lookup_state_laws` | Lookup US State & Federal Children's Privacy Laws | — |
| `lookup_online_safety_resources` | Search Online Safety Topics Across All Knowledge Bases | topic |
| `fetch_source_content` | Fetch and Read a Source URL | url |
| `search_kb_semantic` | Keyword Search Across KB Cells | query |
| `search_primary_sources` | Search Original Legal & Regulatory Documents | query |
| `lookup_market_insights` | Pre-computed Compliance Metrics | market |
| `get_metric_glossary` | Market Insights Metric Glossary | — |
| `lookup_legal_horizons` | Search Legal Horizons Newsletter Archive | — |
| `lookup_recent_updates` | List Recently Published KB Changes | — |
| `lookup_recent_monitoring` | Discover: Recent Monitoring Signals (unverified) | — |
| `search_monitoring_archive` | Discover: Search Monitoring Archive (unverified) | query |
| `get_monitoring_entry` | Discover: Monitoring Entry Detail (unverified) | entryId |
| `submit_feedback` | Submit Feedback to k-ID | — |

## 2. Markets (202)

AD, AE, AF, AG, AL, AM, AO, AQ, AR, AT, AU, AZ, BA, BB, BD, BE, BF, BG, BH, BI, BJ, BN, BO, BQ, BR, BS, BT, BW, BY, BZ, CA, CD, CF, CG, CH, CI, CL, CM, CN, CO, CR, CU, CV, CY, CZ, DE, DJ, DK, DM, DO, DZ, EC, EE, EG, ER, ES, ET, EU, FI, FJ, FM, FR, GA, GB, GD, GE, GH, GM, GN, GQ, GR, GS, GT, GW, GY, HK, HN, HR, HT, HU, ID, IE, IL, IN, IQ, IR, IS, IT, JM, JO, JP, KE, KG, KH, KI, KM, KN, KR, KW, KZ, LA, LB, LC, LI, LK, LR, LS, LT, LU, LV, LY, MA, MC, MD, ME, MG, MH, MK, ML, MM, MN, MO, MR, MT, MU, MV, MW, MX, MY, MZ, NA, NE, NG, NI, NL, NO, NP, NR, NZ, OM, PA, PE, PG, PH, PK, PL, PS, PT, PW, PY, QA, RO, RS, RU, RW, SA, SB, SC, SD, SE, SG, SI, SK, SL, SM, SN, SO, SR, SS, ST, SV, SY, SZ, TD, TG, TH, TJ, TL, TM, TN, TO, TR, TT, TV, TW, TZ, UA, UG, US, UY, UZ, VA, VC, VE, VN, VU, WS, XK, YE, ZA, ZM, ZW

## 3. Governance Levels (Multi-Level Coverage)

The neimo. regulatory landscape spans **multiple levels of government** — from
national down to local. The trial documentation (k-ID) explicitly notes that
the 100 research requests "ersetzen keine vollständige Validierung sämtlicher
**Gemeinden, Städte und Länder**" (do not replace a complete validation of all
**municipalities, cities, and countries**) — i.e., the full regulatory picture
is multi-level and must be validated per question at the relevant governance level.

| Governance level | Scope | Verified in KB | Source |
|---|---|---|---|
| **Country / Market** (Länder) | 202 markets (ISO codes + EU + XK) | ✅ 202 markets · 16 sections · ~17,000 rows | `compare_regulations markets=["*"]` |
| **State / Federal** (Staatliche Regierung) | US state & federal laws | ✅ 127 laws · 46 states + federal | `lookup_state_laws` |
| **City / Municipality** (Städte / Gemeinden) | Local-level regulations | ⚠️ Named as a validation level in the trial docs; not separately enumerated in the KB | k-ID trial email |

**Key point:** The KB's *verified* granularity is **country (202 markets) + US
state (127 laws)**. The trial documentation explicitly calls out **municipalities
(Gemeinden), cities (Städte), and countries (Länder)** as levels that require
validation — so the full regulatory picture spans from national government down
to local government. For any specific question, the actual jurisdiction and legal
situation must be secured by appropriate sources at the relevant governance level
(per k-ID's own positioning: "die tatsächliche Zuständigkeit und Rechtslage muss
je nach Fragestellung durch geeignete Quellen abgesichert werden").

> Source: neimo. trial email (k-ID): "Die 100 Anfragen ersetzen keine vollständige
> Validierung sämtlicher Gemeinden, Städte und Länder. neimo. deckt bestimmte
> regulatorische Themen ab; die tatsächliche Zuständigkeit und Rechtslage muss je
> nach Fragestellung durch geeignete Quellen abgesichert werden."

## 4. Section Taxonomy (16 sections per market)

| Section | Key | Markets covered | Total rows | Fields (markets in sample) |
|---|---|---|---|---|
| Age Threshold | `age-threshold` | 202 | 445 | Digital Consent Age (131), Contract / Civil Age (56), Exceptions / Alternatives (15) |
| Age Assurance | `age-assurance` | 71 | 167 | Is there a requirement to deploy Age Assurance? (71), When must age assurance be performed? (22), What are the principles that apply to the deployment of age assurance (21), What methods of age assurance are permissible for medium-risk services (e.g., social media)? (16), What methods of age assurance are permissible for high-risk services (e.g, adult content, restricted goods)? (14), What methods of age assurance are permissible for low-risk services (e.g. video games) (13), What methods of age assurance are permissible? (5), What methods of age assurance should be avoided? (4), What methods of age assurance are considered most effective? (1) |
| Parental Consent | `parental-consent` | 196 | 900 | Is parental consent required? (196), Are there any approved method(s) for parental consent? (2), What game / service information must be notified to a parent? (2) |
| Special Privacy Policy for Kids/Teens | `special-privacy-policy-for-kids-teens` | 199 | 606 | Is a separate privacy policy for kids/teens required? (176), Does a privacy policy need to be in a specific language? (15), What must the privacy policy for kids/teens include? (8), What other requirements (if any) apply to the privacy policy (e.g., style, format, mandatory language)? (1) |
| Changes to EULA & Privacy Policy | `changes-to-eula-and-privacy-policy` | 201 | 381 | Does a change to the Terms of Service / EULA need to be notified to a parent / child? (201) |
| Game Notice(s) | `game-notice-s` | 201 | 1135 | What (if any) information about basic game characteristics needs to be notified to a parent / child? (201) |
| Record Keeping & Audit | `record-keeping-and-audit` | 201 | 402 | What (if any) rights does the data protection authority have to audit/request information specifically related to processing personal information of minors? (201) |
| Penalties & Enforcement | `penalties-and-enforcement` | 202 | 394 | Penalties (201), Enforcement (1) |
| Settings | `settings` | 175 | 6029 | Text Chat (Private) (114), Restricted Advertising Content (51), Text Chat (Public) (13), Direct Marketing (7), Loot boxes - Tier 4 (Paid Open Loop) (4), Mature Language (3), General (3), Profiling (2), AI Model Training (1), In-Game Real-Money Purchases (1), Loot Boxes - Tier 2 (Paid Closed Loop, no gameplay impact) (1) |
| Monetization Model(s) | `monetization-model-s` | 200 | 1196 | In-Game Advertising (200) |
| Data Subject Rights | `data-subject-rights` | 192 | 1138 | Access (191), Deletion (8), Portability (1) |
| Gaming Restrictions | `gaming-restrictions` | 201 | 573 | Is there a gaming curfew for kids/teens? (182), Are there restrictions on "nudge" techniques or dark patterns applicable to kids/teens? (12), Are there spending limits or restrictions for kids/teens? (7) |
| Processing Requirements for Kids/Teens Personal Data | `processing-requirements-for-kids-teens-personal-data` | 196 | 728 | Are there specific security requirements that apply to personal data of kids/teens? (172), Are there specific Privacy Impact Assessments that are necessary when processing personal data of kids/teens? (28) |
| Trust & Safety | `trust-and-safety` | 168 | 2623 | Cyberbullying and Harassment (121), AI (52), Child Sexual Abuse Materials (CSAM) (23), General (4) |
| Most Common Compliance Errors | `most-common-compliance-errors` | 68 | 186 | Consent (65), Settings (60), Trust & Safety (60), Personal data processing (1) |
| Upcoming Changes | `upcoming-changes` | 67 | 92 | Law(s) (65), Guidance (27) |

> Field counts come from global sweeps capped at 200 rows per call; for truncated sections the field list is a sample, not exhaustive. `markets covered` = markets with at least one row in that section.


## 5. US State & Federal Laws

Total: **127** across 46 states. Status: {'Pending': 16, 'Active': 60, 'Blocked': 13, 'Proposed': 22, 'Failed': 8, 'Challenged': 8}

### Alabama
- App Store Verification Act, HB 161 — Pending (effective 01-01-2027)
- Alabama HB 164 — Active (effective 10-01-2024)
- Alabama Personal Data Protection Act, HB 351 — Pending (effective 05-01-2027)

### Arizona
- Arizona HB 2112 — Active (effective 09-26-2025)

### Arkansas
- Arkansas Children and Teens’ Online Privacy Protection Act, HB 1717 — Active (effective 07-01-2026)
- Arkansas SB 66 — Active (effective 07-31-2025)
- Social Media Safety Act, SB 396, Act 689 (as amended by Acts 900 and 901) — Blocked (effective 04-21-2026)

### California
- California Consumer Privacy Act, §1798.120(c)
(Now known as the California Privacy Rights Act) — Active (effective 01-01-2020)
- AB 1949 — Blocked (effective TBD)
- SB 976 — Blocked (effective 01-01-2025)
- A.B. 1709 — Proposed (effective TBD)
- California Age-Appropriate Design Code Act, §1798.99.31(a)(6) — Active (effective July 1, 2024)
- AB-1043 Age verification signals: software applications and online services — Pending (effective 01-01-2027)

### Colorado
- Colorado Bill, SB 41 — Active (effective 10-01-2025)
- Colorado SB25-201 — Failed (effective 07-01-2026)
- Colorado Privacy Act Regulations, 4 CCR 904-3 — Proposed (effective TBD)
- Colorado Privacy Act, SB 21-190 — Active (effective 07-01-2023)
- Protections for Users of Social Media, SB 25-086 — Challenged (effective 08-06-2025 

(if the General Assembly adjourns sine die on May 7, 2025))

### Connecticut
- An Act Concerning Online Privacy, Data and Safety Protections, SB3, §8-13, Conn. Gen. Stat. 42-529 (PART 1) — Active (effective 07-01-2023)
- An Act Concerning Online Privacy, Data and Safety Protections, SB3, §8-13, Conn. Gen. Stat. 42-529 (PART 3) — Pending (effective 01-01-2028)
- An Act Concerning Online Privacy, Data and Safety Protections, SB3, §8-13, Conn. Gen. Stat. 42-529 (PART 2) — Active (effective 10-01-2024)
- SB5 (AI Chatbots) — Pending (effective 01-01-2027)
- Connecticut Data Privacy Act (CTDPA) SB 1295 — Active (effective 07-01-2026)
- AN ACT CONCERNING DATA PRIVACY, ONLINE MONITORING,
SOCIAL MEDIA AND DATA BROKERS, SB 1356 — Active (effective 10-01-2025)

### Delaware
- Delaware Personal Data Privacy Act, HB 154 — Active (effective 01-01-2025)

### FEDERAL
- COPPA + FTC CASE LAW — Active (effective 04-01-2000)
- COPPA 2.0 — Proposed (effective 04-22-2026)

### Florida
- An Act Relating to the Online Protections for Minors, HB 3 — Challenged (effective 01-01-2025)
- Protection of Children in Online SpacesFla. Stat. § 501.1735, SB 262 — Active (effective 07-01-2024)
- App Store Accountability Act, FLS1722 — Proposed (effective 07-01-2027)

### Georgia
- Georgia SB 351, Protecting Georgia's Children on Social Media Act of 2024 — Blocked (effective 07-01-2025)
- SB540 (Chatbots) — Pending (effective 07-01-2027)
- Protecting Georgia's Children on Social Media Act, SB 351, Act 463 — Blocked (effective 07-01-2025)

### Hawaii
- Hawaii HB NO. 1198 — Proposed (effective n/a)

### Idaho
- Idaho H 498 — Active (effective 07-01-2024)

### Illinois
- Children’s Social Media Safety Act, HB 5511 — Pending (effective 01-01-2028)
- Illinois Data Privacy and Protection
Act, HB 3041 — Proposed (effective TBD (180 days))
- HB5511 (Digital Age Assurance) — Proposed (effective 01-01-2028)
- Illinois Privacy Rights Act, SB 0052 — Proposed (effective TBD (1 year))
- Illinois SB2082 — Proposed (effective n/a)

### Indiana
- Indiana SB 11, Minor access and use of social media. — Failed (effective 07-01-2025)
- Indiana SB 17 — Active (effective 08-16-2024)
- Indiana Consumer Data Protection Act — Active (effective 01-01-2026)

### Iowa
- Iowa Consumer Data Protection Act, SF 262 — Active (effective 01-01-2025)
- Iowa HF 864 — Proposed (effective n/a)
- SF 2417 (AI Chatbots) — Pending (effective 07-01-2027)

### Kansas
- Kansas SB 394 — Active (effective 07-01-2024)

### Kentucky
- Kentucky Consumer Data Protection Act — Active (effective 01-01-2026)
- Kentucky HB 278 — Active (effective 07-15-2024)

### Louisiana
- Louisiana HB142 — Active (effective 01-01-2023)
- Act 502, SB 386. LOUISIANA DATA PRIVACY ACT — Pending (effective 01-01-2027)
- HB 977 (App Store Accountability Act) — Pending (effective 07-01-2027)
- Secure Online Child Interaction and Age Limitation Act La. Stat. Ann. §§ 51:1751–59 — Blocked (effective 07-01-2024)
- Pornography Age
19 Verification Enforcement Act" ("PAVE Act"), HB77 — Active (effective 08-01-2023)

### Maine
- An Act to Enact the Maine Data Privacy and Protection Act' — Failed (effective TBD)

### Maryland
- The Maryland Age Appropriate Design Code Act (“The Kids Code”), HB 603/SB 571 — Challenged (effective 10-01-2024)
- Maryland Online Data Privacy Act of 2024, SB 0541 — Active (effective 10-01-2025)

### Michigan
- Michigan Personal Data Privacy Act — Proposed (effective TBD)

### Minnesota
- Minnesota Consumer Data Privacy Act — Pending (effective 07-31-2025)
- CHAPTER 111--H.F.No. 4138, HF 4138 (Stop Harms From Social Media) — Pending (effective 07-01-2027)

### Mississippi
- Consumer Data Protection Act, SB 2500;

Walker Montgomery Protecting Children Online Act — Blocked (effective 07-01-2024)
- Mississippi Consumer Data Protection Act, SB 2500 — Failed (effective TBD)
- Mississippi SB 2346 — Active (effective 07-01-2023)
- Mississippi Consumer Data Privacy Act, SB 2779 — Failed (effective TBD)

### Missouri
- 15 CSR 60-17.010 — Active (effective 11-30-2025)

### Montana
- Montana Consumer Data Privacy Act — Active (effective 10-01-2024)
- Montana SB 544 — Active (effective 01-01-2024)
- SB 297 — Active (effective 10-01-2025)

### Nebraska
- Parental Rights in Social Media Act, LB 383 — Challenged (effective 07-01-2026)
- Nebraska Data Privacy Act — Active (effective 01-01-2025)
- Nebraska LB 1092 — Active (effective 07-19-2024)
- Age-Appropriate Online Design Code Act, LB 504, amended by LB838 — Active (effective 07-17-2026)
- Data Elimination and Limiting Extensive Tracking and Exchange Act, LB 602 — Proposed (effective TBD)

### Nevada
- SB 63 — Failed (effective 01-01-2026)

### New Hampshire
- New Hampshire bill 255-FN — Active (effective 01-01-2025)

### New Jersey
- New Jersey S4455 — Proposed (effective n/a)
- New Jersey Bill SB 332 — Active (effective 01-15-2025)
- New Jersey Age-Appropriate Design Code, A-4015/S3413 — Pending (effective 9-1-2027)

### New York
- “Stop Addictive Feeds Exploitation (SAFE) for Kids Act,” SB 7694A — Active (effective 12-17-2024)
- Online Consumer Protection Act, AB 3087 — Proposed (effective TBD (180 days))
- New York Child Data Protection Act, Senate Bill SB 07695 — Active (effective 06-20-2025)
- New York Privacy Act, SB 3044 — Proposed (effective TBD)

### North Carolina
- North Carolina HB 8 — Active (effective 01-01-2024)

### North Dakota
- North Dakota SB 2380 — Active (effective 09-30-2025)
- North Dakota HB 1561 — Active (effective 09-26-2025)

### Ohio
- House Bill 226 / House Bill 302 — Proposed (effective TBD)
- Ohio
Social Media Parental Notification Act, HB 33, §1349.09(A)(2), (B)(1) — Blocked (effective 10-03-2023)
- Ohio HB 96 — Active (effective 09-30-2025)

### Oklahoma
- Oklahoma Data Privacy Act, SB 546 — Pending (effective 01-01-2027)
- Oklahoma SB 1959 — Active (effective 11-01-2024)

### Oregon
- Oregon Consumer Privacy Act — Active (effective 07-01-2024)
- HB 2008 — Active (effective 01-01-2026)

### Rhode Island
- Rhode Island Data Transparency and Privacy Protection Act — Active (effective 01-01-2026)

### South Carolina
- Stop Harm from Addictive Social Media, H4951 — Proposed (effective tbd)
- South Carolina HB 3424 — Active (effective 01-01-2025)
- Age Appropriate Design Code Act — Challenged (effective 02-05-2026)
- South Carolina Age Appropriate Design Code, HB 3431 — Challenged (effective TBD (90 days))

### South Dakota
- South Dakota HB 1053 — Active (effective 07-01-2025)

### Tennessee
- Protecting Children from Social Media Act, HB 1891, TN Code §§ 47-18-5701 to 5706 — Challenged (effective 01-01-2025)
- Tennessee Information Protection Act — Active (effective 07-01-2025)
- Protect Tennessee Minors Act, SB 1792 — Active (effective 01-01-2025)

### Texas
- Securing Children Online Through Parental Empowerment (SCOPE) Act, HB 18, Tex. Bus. & Com.Code Ann. §§ 509.001–152 — Active (effective 09-01-2024)
- Texas Data Privacy
and Security Act, HB 4 — Active (effective 07-01-2024)
- Texas HB 1181 — Active (effective 09-19-2023)
- Texas App Store Accountability Act, SB 2420 — Blocked (effective 01-01-2026)
- Texas HB 186 — Failed (effective 09-01-2025)

### Utah
- Utah Consumer Privacy Act, SB 227 — Active (effective 12-31-2023)
- Social Media Regulation Amendments, SB 194 — Blocked (effective 10-01-2024)
- Utah SB 287 — Active (effective 05-03-2023)
- Data Sharing Amendments to Utah Consumer Privacy Act (Utah Digital Choice Act), HB 418 — Active (effective 07-01-2026)
- Utah Social Media Regulation Act Part 1, 13-63-102 — Blocked (effective 03-01-2024)
- Utah App Store Accountability Act Amendments, HB 0498 — Pending (effective 05-06-2027)
- Social Media Amendments§§ 78B-3-1101-1106 — Blocked (effective 10-01-2024)

### Vermont
- Vermont Age-Appropriate Design Code Act (Commerce and trade; protection of personal information; privacy of
6 minors), HB 210, SB 69 — Pending (effective 01-01-2027)
- Vermont Data Privacy and Online Surveillance Act, HB 208 — Proposed (effective 01-01-2027)
- HB 211 — Proposed (effective 01-01-2027)
- S. 71 (An act relating to consumer data privacy and online surveillance) — Proposed (effective TBD)

### Virginia
- Consumer Data Protection Act; Protections for Children, HB 707, VA Code §59.1-575 et seq. — Active (effective 01-01-2025)
- Virginia Consumer Data Protection Act, SB 1392 — Active (effective 01-01-2023)
- Consumer Protection Act; prohibited practices, etc., reproductive or sexual health information, SB 754 — Active (effective 07-01-2025)
- Consumer Data Protection Act; social media platforms, responsibilities and prohibitions to minors, SB 854 — Challenged (effective 01-01-2026)
- Consumer Data Protection Act, SB 854 — Blocked (effective TBD)
- Virginia SB 1515 — Active (effective 07-01-2023)
- App Store Accountability Act, HB757 — Proposed (effective 07-01-2027)

### Washington
- People's Privacy Act, HB 1671 — Proposed (effective n/a)

### Wisconsin
- Wisconsin (AB105) HB105 — Failed (effective n/a)

### Wyoming
- Wyoming HB 43 — Active (effective 07-01-2025)


## 6. Pre-computed Compliance Metrics (glossary)

- **Loot Boxes** — The game allows a minor (without parental consent) to engage with mechanics that provide a randomized assortment of virtual items for real or virtual currency.
- **Advertising** — The game displays advertisements (e.g., video, pop-ups, banners) to a minor without parental consent.
- **Age Gate** — The presence of a mechanism that prompts the user for age information (e.g., specific age, date of birth, or age band) before allowing access to the game.
- **Terms Minimum Age** — The minimum age required to play, as stated in the Terms of Service.
- **Confirm Over Age** — An age gate method relying on a self-declaration statement or checkbox (e.g., "I confirm I am over 13 years of age").
- **Age Verification** — The presence of methods that go beyond self-declaration to verify or estimate the user's actual age (e.g., facial age estimation, ID verification).
- **Prompts Parental Consent** — The presence of a workflow that halts the minor's onboarding and prompts a parent or guardian to provide parental consent before the minor can access the game or specific features.
- **Credit Card** — A method of obtaining Verifiable Parental Consent (VPC) where the parent is asked to verify their adult status using a valid credit card. This may entail a nominal charge or authorization being placed on a parent's credit card.
- **Knowledge Questions** — A method of obtaining Verifiable Parental Consent (VPC) that challenges the parent with knowledge-based questions that are difficult for someone other than the parent to answer correctly.
- **Age Estimation** — A method of obtaining Verifiable Parental Consent (VPC) utilizing facial analysis technology to estimate the age of the parent.
- **Email** — A method of obtaining Verifiable Parental Consent (VPC) by sending an email to the parent with a confirmation link.
- **Signed Form** — A method of obtaining Verifiable Parental Consent (VPC) requiring the parent to sign a consent form and return it via mail, fax, or electronic scan.
- **Other** — Alternative methods of Verifiable Parental Consent (VPC) utilized by the game that do not fall into standard categories (e.g., calling a toll-free number, video conferencing with a support agent).
- **Parental Portal** — A dedicated account or interface for parents or guardians to review, manage, and adjust the settings, permissions, and data collection practices associated with their child's game account.
- **Game Preferences** — A parental control feature allowing parents or guardians to customize specific game preferences and settings (e.g., content filters or difficulty) to tailor their child's experience.
- **Spending Limits** — A parental control feature allowing parents or guardians to define fixed financial limits or entirely block real-money spending by the minor within the game.
- **Voice Chat Controls** — A parental control feature allowing parents or guardians to choose whether the minor can access real-time voice communication features.
- **Social Sharing Controls** — A parental control feature allowing parents or guardians to choose whether the minor can link external social media accounts or share in-game achievements and content to external platforms.
- **Screen Time Limits** — A parental control feature allowing parents or guardians to set time limits on gameplay (e.g., on a daily or weekly basis).
- **Other Settings** — Additional, non-standard parental control options provided by the game to help guardians manage the minor's experience.
- **In-App Purchases** — The game allows a minor (without parental consent) to purchase virtual goods, currency, or other digital items using real money.
- **Public Text Chat** — The game allows a minor (without parental consent) to send free-text messages in public channels.
- **ID** — A method of obtaining Verifiable Parental Consent (VPC) where the parent is asked verify their adult status using a government-issued ID.
- **Custom Usernames** — The game allows a minor (without parental consent) to create and display a custom username or gamertag that is visible to other users.
- **Asks Specific Age** — An age gate method where users must specifically select or input their exact age (e.g., via a slider, keypad, or dropdown menu) rather than a range or confirmation statement.
- **Asks Date of Birth** — A specific type of age gate where users must input their birthdate (Full Date of Birth (DD/MM/YY), Month & Year (MM/YYYY), or Year Only (YYYY)) before being granted access to the game.
- **Custom Avatars** — The game allows a minor (without parental consent) to create, customize, or upload a visual avatar or profile image that represents them within the game experience.
- **Location Sharing** — The game allows a minor (without parental consent) to share their precise or real-time geographic location with other users or within the game for location-based features.
- **Add Friends** — The game allows a minor (without parental consent) to send, receive, and accept friend or contact requests from other users within the game experience.
- **Private Chats** — The game allows a minor (without parental consent) to communicate privately (1-on-1) with other users.
- **Public Chats** — The game allows a minor (without parental consent) to communicate in public, broadcasted chat channels.
- **Private Text Chat** — The game allows a minor (without parental consent) to send private free-text messages to other users.
- **Private Voice Chat** — The game allows a minor (without parental consent) to engage in real-time, private voice communication with other users.
- **Social Account Linking** — The game allows a minor (without parental consent) to connect external social media accounts or share content to external platforms.
- **Report Players** — The presence of an accessible Trust & Safety tool allowing the minor to report other users for toxicity, harassment, or abuse.
- **Report Content** — The presence of an accessible Trust & Safety tool allowing the minor to report inappropriate content (e.g., virtual elements, user-generated content, or maps) within the game.
- **Child Privacy Policy** — The presence of a dedicated, standalone privacy policy tailored for children.
- **Recommended Content** — The game algorithmically surfaces personalized content and recommendations (eg., channels, friend suggestions) to a minor without parental consent.
- **Privacy Policy Opt-In** — A check on whether the game requires an active acknowledgement or consent to the Privacy Policy before playing.
- **Privacy Policy Updated Date** — The specific date on which the privacy policy was last modified, useful for verifying whether policies have been updated to reflect recent regulatory changes.
- **Child Privacy Section** — The presence of a dedicated section within the broader general privacy policy that explicitly addresses data collection, usage, and parental rights as they relate to children.
- **Privacy Policy Last Updated** — Whether the privacy policy includes a "last updated" or "effective" date.
- **ToS Opt-In** — A check on whether the game requires an active acknowledgement or consent action (e.g., a checkbox or confirm button) to the Terms of Service, EULA, or Service Agreement before access is granted.
- **Child Directed Mode** — A specific game mode designed for minors that automatically disables high-risk features (e.g., chat, purchases, data sharing) by default.
- **Public Voice Chat** — The game allows a minor (without parental consent) to participate in public, real-time voice communication.
- **Asks Month and Year of Birth** — An age gate method where users must input their month and year of birth before being granted access to the game.
- **Asks Year of Birth** — An age gate method where users must input their year of birth before being granted access to the game.
- **Ask Age Category** — An age gate method where users select from predefined age bands or ranges (e.g., "Under 13", "13–17", "18+") rather than entering a specific age.
- **Age Assurance at Sign-Up** — A targeted age assurance check triggered specifically at the point of account registration, establishing an age-verified profile before any gameplay or data collection occurs.
- **Age Assurance for Mature Content** — A targeted age verification check triggered specifically when a user attempts to access content rated for mature audiences.
- **Age Assurance for Chat** — A targeted age verification check triggered before granting access to communication features (text or voice chat).
- **Age Assurance for Loot Boxes** — A targeted age verification check triggered before allowing engagement with randomized virtual item purchases (loot boxes).
- **Age Assurance for In-App Purchases** — A targeted age verification check triggered prior to completing in-app purchases.
- **Allows Age Retry** — Whether the game allows a user to retry and input a different age after initially entering one that restricts access.
- **Age Retry Prevention Mechanisms** — The specific technical or procedural mechanisms in place (e.g., cookie blocking, device fingerprinting, or cooldown periods) designed to prevent a user from circumventing an age gate after an initial failure.
- **Rewarded Videos** — The game allows a minor (without parental consent) to opt into viewing advertisements in exchange for virtual rewards.
- **Advertising Opt-Out Available** — The presence of a mechanism allowing the user to opt out of receiving advertisements.
- **Advertising Consent Requested** — A check on whether the game requests user consent (e.g., via tick box or toggle) before displaying advertisements.
- **AI-generated Avatars** — The game allows a minor (without parental consent) to generate their visual avatar using generative AI technology which then may be used within the gaming environment to represent that user.
- **AI Chatbots** — The game allows a minor (without parental consent) to engage with AI-driven chat functions (e.g., as part of the game experience or for support functions).
- **Asks Date, Month and Year of Birth** — An age gate method where users must input their date, month and year of birth during account creation.

## 7. Live KB Change Feed (recent updates)

50 recent changes across markets: AE, AL, AU, BG, BO, BY, CN, CU, CY, CZ, DE, DK, FI, GB, GR, HR, HU, IS, IT, JO, KR, KZ, LI, LT, LU, NI, NL, NO, OM, PH…

| Market | Section | Field | Column | Before → After | Published | Status |
|---|---|---|---|---|---|---|
| BO | Settings | Loot boxes - Tier 4 (Paid Open Loop) | Minimum Age | ∅ → Prohibited (All) | 2026-10-09 | kid-reviewed |
| AL | Settings | AI Chatbot | Threshold Age | ∅ → 16 | 2026-10-08 | kid-reviewed |
| JO | Settings | AI Chatbot | Threshold Age | ∅ → 18 | 2026-10-08 | kid-reviewed |
| PH | Age Threshold | Digital Consent Age | Response | ∅ → 18 | 2026-10-07 | kid-reviewed |
| TW | Settings | Loot Boxes - Tier 2 (Paid Closed Loop, no gameplay impact) | Threshold Age | 18 → None | 2026-10-06 | kid-reviewed |
| PK | Settings | Loot boxes - Tier 4 (Paid Open Loop) | Threshold Age | Prohibited (All) → None | 2026-10-06 | kid-reviewed |
| AU | Settings | Loot Boxes - Tier 1 (Simulated Gambling) | Default Off If Under | 18 → None | 2026-09-30 | kid-reviewed |
| LT | Gaming Restrictions | Are there restrictions on "nudge" techniques or dark patterns applicable to kids/teens? | Response | ∅ → Yes | 2026-09-28 | kid-reviewed |
| LU | Data Subject Rights | Objection | Response | Yes → None | 2026-09-27 | kid-reviewed |
| PT | Gaming Restrictions | Are there restrictions on "nudge" techniques or dark patterns applicable to kids/teens? | Response | ∅ → Yes | 2026-09-27 | kid-reviewed |

## 8. Legal Horizons (newsletter archive)

- [Legal Horizons - September 2026] PP Tunas Enforcement: Risk Assessments and Age Restrictions for Online Services (ID)
- [Legal Horizons - June 2026] Loot Box Mass Enforcement (BR)
- [Legal Horizons - June 2026] Social Media Ban for Under 15s (AE)
- [Legal Horizons - June 2026] Digital Safety Act (Bill C-34) (CA)
- [Legal Horizons - May 2026] Age Assurance Enforcement Wave (US)
- [Legal Horizons - May 2026] ANPD Age Assurance Guidance (BR)
- [Legal Horizons - April 2026] Federal Privacy Legislation Updates - SECURE Data Act and Parents Over Platforms Act (United States (Federal))
- [Legal Horizons - April 2026] State Law Enforcement Actions and Settlements (United States (State Level))
- [Legal Horizons - April 2026] eSafety Commissioner Age Verification Compliance Guidance (AU)
- [Legal Horizons - April 2026] Social Media Ban (Senate Bill 79/2026) (FR)

## 9. Market Profile Shape (sample: DE)

DE has **198** KB rows. Row shape: `market, section, sectionKey, field, column, value, reference, necessity, status, verificationStatus`

Each row: market, section, sectionKey, field, column, value, reference (law + URL), necessity (e.g. mandatory_legal_requirement), status (lifecycle), verificationStatus (kid-reviewed).

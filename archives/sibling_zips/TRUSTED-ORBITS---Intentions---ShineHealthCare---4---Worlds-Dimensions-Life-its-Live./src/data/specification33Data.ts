export interface SpecificationCategory {
  title: string;
  count: number;
  description: string;
  items: string[];
}

export const SPECIFICATIONS_33_DATA: Record<string, string[]> = {
  "33 TABLES": [
    "Source inventory", "Institution registry", "API registry", "Dataset matrix",
    "Project register", "Partner matrix", "Standards index", "Compliance matrix",
    "Risk register", "Control register", "Evidence ledger", "Asset register",
    "Heritage register", "Research facility matrix", "Technology landscape", "Funding landscape",
    "Capability matrix", "Dependency matrix", "Service catalogue", "Identity matrix",
    "Access matrix", "Version matrix", "Release matrix", "Incident table",
    "Audit event table", "Change log", "Decision log", "Case register",
    "Scenario matrix", "Validation matrix", "Lifecycle table", "RACI table", "KPI table"
  ],
  "33 GRAPHS": [
    "Line", "Bar", "Stacked bar", "Area",
    "Stacked area", "Spline", "Step", "Scatter",
    "Bubble", "Radar", "Polar", "Heatmap",
    "Histogram", "Box plot", "Violin", "Waterfall",
    "Funnel", "Sankey", "Chord", "Network",
    "Force-directed", "Dependency", "Causal loop", "Gantt-style",
    "Burnup", "Burndown", "Gauge", "Bullet",
    "Treemap chart", "Sunburst", "Calendar heatmap", "Contour", "Streamgraph"
  ],
  "33 SCALES": [
    "Readiness", "Evidence confidence", "Source authority", "Data quality",
    "Security sensitivity", "Interoperability", "Maturity", "Risk",
    "Impact", "Urgency-free priority", "Feasibility", "Reusability",
    "Sustainability", "Accessibility", "Resilience", "Trust",
    "Provenance completeness", "API quality", "Documentation quality", "Research potential",
    "Innovation potential", "Partner fit", "Operational criticality", "Change complexity",
    "Cost band", "Compute intensity", "Storage intensity", "Latency class",
    "Geographic reach", "Institutional reach", "Dependency depth", "Validation strength", "Public value"
  ],
  "33 DIAGRAMS": [
    "System architecture", "Layer cake", "Hub-and-spoke", "Flow",
    "Sequence", "Swimlane", "State machine", "Finite-state graph",
    "C4 context", "C4 container", "C4 component", "Entity relationship",
    "Component map", "Trust chain", "Gate chain", "Decision tree",
    "Lifecycle", "Feedback loop", "Circular economy loop", "Research funnel",
    "Innovation pipeline", "Escalation path", "Incident response", "Capability map",
    "Service map", "Data lineage", "Control loop", "Risk bow-tie",
    "Cause tree", "Outcome tree", "Logic model", "Theory of change", "Operating model"
  ],
  "33 MAPPINGS": [
    "Institution↔service", "Institution↔API", "Service↔dataset", "Dataset↔standard",
    "Project↔partner", "Project↔research", "Asset↔provenance", "Asset↔digital twin",
    "System↔dependency", "System↔risk", "Control↔evidence", "Policy↔requirement",
    "Requirement↔test", "Test↔result", "User↔role", "Role↔capability",
    "Capability↔resource", "Resource↔audit", "Research↔facility", "Research↔dataset",
    "Technology↔maturity", "Technology↔standard", "Programme↔project", "Funding↔project",
    "Country↔institution", "Jurisdiction↔rule", "Archive↔object", "Object↔license",
    "Case↔evidence", "Scenario↔assumption", "Scenario↔indicator", "KPI↔objective", "Objective↔outcome"
  ],
  "33 TREEMAPS": [
    "Institution portfolio", "Infrastructure portfolio", "API estate", "Dataset estate",
    "Research domains", "Project portfolio", "Technology domains", "Risk universe",
    "Compliance obligations", "Security controls", "Service landscape", "Partner ecosystem",
    "Funding programmes", "Heritage collections", "Asset classes", "Compute estate",
    "Storage estate", "Network estate", "Energy portfolio", "Transport portfolio",
    "Data domains", "AI model estate", "Software estate", "Hardware estate",
    "Capability landscape", "Geographic footprint", "Institutional footprint", "Knowledge domains",
    "Scenario portfolio", "Case portfolio", "Innovation pipeline", "Evidence universe", "Audit universe"
  ],
  "33 DESIGN ELEMENTS": [
    "Glass card", "Metal edge", "Soft glow", "Hairline divider",
    "Orbit ring", "Starfield", "Sun disc", "Moon crescent",
    "Metallic chip", "Signal dot", "Status badge", "Back button",
    "Info button", "Case button", "Breadcrumb", "Mini-map",
    "Timeline wave", "Node halo", "Data capsule", "Source tag",
    "Version tag", "Trust badge", "Provenance ribbon", "Hover lens",
    "Focus ring", "Depth shadow", "Reflection streak", "Gradient mesh",
    "Footprint marker", "Spatial pin", "3D cube", "Connection filament", "Context drawer"
  ],
  "33 STYLES": [
    "Apple-like glass", "Observatory dark", "Metallic premium", "Institutional minimal",
    "Scientific grid", "Archive museum", "Cyber secure", "Executive black",
    "Platinum light", "Gold accent", "Silver accent", "Bronze accent",
    "Copper accent", "Brass accent", "Polar night", "Moonlit",
    "Sunrise", "Deep space", "Quiet luxury", "Data dense",
    "Editorial", "Technical blueprint", "Neo-industrial", "Heritage modern",
    "Research lab", "Government service", "Boardroom", "Holographic",
    "Spatial command", "Museum label", "Evidence first", "Calm dashboard", "Adaptive responsive"
  ],
  "33 ANIMATIONS": [
    "Fade in", "Fade out", "Slide up", "Slide down",
    "Slide left", "Slide right", "Scale in", "Scale out",
    "Blur reveal", "Glow pulse", "Edge shimmer", "Specular sweep",
    "Orbit drift", "Star twinkle", "Node pulse", "Link draw",
    "Graph converge", "Graph disperse", "Wave travel", "Ripple",
    "Magnetic snap", "Depth parallax", "Card lift", "Drawer expand",
    "Drawer collapse", "State morph", "Status pulse", "Progress sweep",
    "Shimmer skeleton", "Sunrise glow", "Moonrise glow", "Metal flip", "Lens refocus"
  ],
  "33 MOUSE EFFECTS": [
    "Hover glow", "Cursor halo", "Magnetic button", "Card tilt",
    "Parallax card", "Spotlight follow", "Specular follow", "Orbit follow",
    "Node highlight", "Link highlight", "Edge brighten", "Depth shift",
    "Shadow drift", "Glass refraction hint", "Text tracking", "Underline draw",
    "Tooltip delay", "Context peek", "Drag-to-pan", "Drag-to-connect",
    "Scroll inertia", "Scroll reveal", "Wheel zoom", "Double-click focus",
    "Long-press info", "Right-click safe menu", "Escape back", "Focus ring sync",
    "Pointer trail", "Soft ripple", "Magnetic snap-back", "Hover compare", "Cursor-to-node line"
  ],
  "33 SCREEN EFFECTS": [
    "Scene fade", "Glass fog", "Ambient glow", "Metal reflection",
    "Edge vignette", "Depth blur", "Spatial zoom", "Focus mode",
    "Context drawer", "Nested modal", "Screen-in-screen", "Minimap overlay",
    "Graph field", "Timeline field", "Source overlay", "Evidence overlay",
    "Audit overlay", "Full-screen case", "Split view", "Compare view",
    "Before/after", "Layer toggle", "Map mode", "3D mode",
    "Archive mode", "Research mode", "Executive mode", "Accessibility mode",
    "Reduced motion mode", "Dark mode", "Light mode", "High contrast", "Presentation mode"
  ],
  "33 IMAGE EFFECTS": [
    "Metallic tint", "Platinum tint", "Gold highlight", "Silver highlight",
    "Bronze warmth", "Copper warmth", "Brass warmth", "Soft bloom",
    "Specular streak", "Reflection map", "Frosted glass", "Depth shadow",
    "Parallax crop", "Edge light", "Moonlight overlay", "Sunlight overlay",
    "Starfield composite", "Lens flare restraint", "Holographic gradient", "Wireframe overlay",
    "Blueprint linework", "3D emboss", "Relief map", "Object highlight",
    "Silhouette reveal", "Masked reveal", "Duotone archive", "Document texture",
    "Micrograin", "Focus vignette", "Spatial haze", "Volumetric glow", "Animated scanline"
  ],
  "33 TEXT EFFECTS": [
    "Headline glow", "Metallic gradient", "Soft shadow", "Kern expansion",
    "Kern compression", "Letter reveal", "Word reveal", "Line reveal",
    "Fade type", "Typewriter", "Underline sweep", "Source highlight",
    "Evidence marker", "Status color shift", "Confidence badge", "Inline tooltip",
    "Expandable citation", "Footnote reveal", "Counter roll", "Number morph",
    "Orbit label", "Path label", "Node label", "Glass label",
    "Breadcrumb dim", "Active tab glow", "Hover emphasis", "Selected text halo",
    "Quote shimmer", "Section divider", "Callout pulse", "Executive emphasis", "Accessibility resize"
  ],
  "33 MOVEMENT": [
    "Orbit", "Wave", "Drift", "Float",
    "Rise", "Fall", "Sweep", "Rotate",
    "Counter-rotate", "Zoom", "Pan", "Track",
    "Follow", "Snap", "Spring", "Elastic settle",
    "Breath pulse", "Pendulum", "Ripple travel", "Converge",
    "Diverge", "Cascade", "Stack", "Fan out",
    "Fold", "Unfold", "Expand", "Collapse",
    "Flip", "Morph", "Reframe", "Re-center", "Return to origin"
  ]
};

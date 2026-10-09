import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { AppNavigation } from "@/components/AppNavigation";
import {
  SignatureCanvas,
  SignatureCanvasRef,
} from "@/components/SignatureCanvas";
import {
  Globe,
  Orbit,
  Shield,
  FileText,
  CheckCircle,
  Calendar,
  Euro,
  Users,
  Target,
  Lightbulb,
  TrendingUp,
  Download,
  Save,
  Printer,
  RotateCcw,
  Clock,
  Award,
  Building,
  Zap,
  Eye,
  Lock,
  AlertTriangle,
} from "lucide-react";
import { cn } from "@/lib/utils";

type OrbitLevel =
  | "CORE"
  | "TRUST"
  | "CIVIC"
  | "DATA"
  | "IDENTITY"
  | "HEALTH"
  | "MOBILITY";
type EIDMethod = "QES" | "AES" | "SES";

interface OrbitFormData {
  // Orbit-Registry
  orbitName: string;
  orbitLevel: OrbitLevel;
  orbitOwner: string;
  orbitGoal: string;
  orbitScope: string;
  orbitTaxonomy: string;

  // BlueLights-Blueprints
  blueprints: Array<{
    id: string;
    title: string;
    version: string;
    scope: string;
  }>;
  blueprintNotes: string;
  blueprintHash: string;

  // Compliance checks
  dsgvo: boolean;
  aiAct: boolean;
  eidas: boolean;
  nis2: boolean;
  iso27001: boolean;
  en301549: boolean;
  etsi: boolean;
  dcatAp: boolean;

  // Legal & Data Protection
  dpo: string;
  legalNotes: string;

  // KPIs, Resonance & Sustainability
  kpiWirkung: string;
  kpiResonanz: string;
  sustainability: string;

  // Risks & Roadmap
  risks: Array<{
    risk: string;
    severity: string;
    probability: string;
    mitigation: string;
  }>;
  roadmap: Array<{
    milestone: string;
    result: string;
    date: string;
    responsibility: string;
  }>;

  // Attachments
  attachments: string;

  // Signature
  sigName: string;
  sigRole: string;
  sigOrg: string;
  sigEid: EIDMethod;
  sigIssuer: string;
  sigSerial: string;
  sigCountry: string;
  sigPlace: string;
  sigDate: string;

  // Declarations
  declAccuracy: boolean;
  declCompliance: boolean;
  declTransparency: boolean;
}

const orbitLevels = [
  {
    value: "CORE" as OrbitLevel,
    label: "CORE",
    description: "Central coordination",
    color: "text-blue-600",
  },
  {
    value: "TRUST" as OrbitLevel,
    label: "TRUST",
    description: "Trust infrastructure",
    color: "text-green-600",
  },
  {
    value: "CIVIC" as OrbitLevel,
    label: "CIVIC",
    description: "Civic participation",
    color: "text-purple-600",
  },
  {
    value: "DATA" as OrbitLevel,
    label: "DATA",
    description: "Data sovereignty",
    color: "text-orange-600",
  },
  {
    value: "IDENTITY" as OrbitLevel,
    label: "IDENTITY",
    description: "Digital identity",
    color: "text-red-600",
  },
  {
    value: "HEALTH" as OrbitLevel,
    label: "HEALTH",
    description: "Health systems",
    color: "text-pink-600",
  },
  {
    value: "MOBILITY" as OrbitLevel,
    label: "MOBILITY",
    description: "Mobility solutions",
    color: "text-teal-600",
  },
];

export default function CodexOrbits() {
  const signatureRef = useRef<SignatureCanvasRef>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<OrbitFormData>({
    orbitName: "",
    orbitLevel: "CORE",
    orbitOwner: "",
    orbitGoal: "",
    orbitScope: "",
    orbitTaxonomy: "CORE · TRUST · CIVIC · DATA · IDENTITY · HEALTH · MOBILITY",
    blueprints: [
      {
        id: "BL-ID-0001",
        title: "Sichere Identitäten (eIDAS)",
        version: "1.0",
        scope: "IDENTITY/CORE",
      },
    ],
    blueprintNotes: "",
    blueprintHash: "",
    dsgvo: false,
    aiAct: false,
    eidas: false,
    nis2: false,
    iso27001: false,
    en301549: false,
    etsi: false,
    dcatAp: false,
    dpo: "",
    legalNotes: "",
    kpiWirkung: "",
    kpiResonanz: "",
    sustainability: "",
    risks: [
      {
        risk: "Vendor-Lock-in",
        severity: "hoch",
        probability: "mittel",
        mitigation: "Standardisierung, Exit-Plan",
      },
    ],
    roadmap: [
      {
        milestone: "M1 – Architektur",
        result: "Blueprint v1.0",
        date: "",
        responsibility: "Lead",
      },
    ],
    attachments: "",
    sigName: "",
    sigRole: "",
    sigOrg: "",
    sigEid: "QES",
    sigIssuer: "",
    sigSerial: "",
    sigCountry: "DE",
    sigPlace: "",
    sigDate: new Date().toISOString().split("T")[0],
    declAccuracy: false,
    declCompliance: false,
    declTransparency: false,
  });

  const updateFormData = (field: keyof OrbitFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const addBlueprint = () => {
    const newBlueprint = { id: "", title: "", version: "", scope: "" };
    updateFormData("blueprints", [...formData.blueprints, newBlueprint]);
  };

  const updateBlueprint = (index: number, field: string, value: string) => {
    const newBlueprints = [...formData.blueprints];
    newBlueprints[index] = { ...newBlueprints[index], [field]: value };
    updateFormData("blueprints", newBlueprints);
  };

  const removeBlueprint = (index: number) => {
    const newBlueprints = formData.blueprints.filter((_, i) => i !== index);
    updateFormData("blueprints", newBlueprints);
  };

  const addRisk = () => {
    const newRisk = { risk: "", severity: "", probability: "", mitigation: "" };
    updateFormData("risks", [...formData.risks, newRisk]);
  };

  const updateRisk = (index: number, field: string, value: string) => {
    const newRisks = [...formData.risks];
    newRisks[index] = { ...newRisks[index], [field]: value };
    updateFormData("risks", newRisks);
  };

  const removeRisk = (index: number) => {
    const newRisks = formData.risks.filter((_, i) => i !== index);
    updateFormData("risks", newRisks);
  };

  const addMilestone = () => {
    const newMilestone = {
      milestone: "",
      result: "",
      date: "",
      responsibility: "",
    };
    updateFormData("roadmap", [...formData.roadmap, newMilestone]);
  };

  const updateMilestone = (index: number, field: string, value: string) => {
    const newRoadmap = [...formData.roadmap];
    newRoadmap[index] = { ...newRoadmap[index], [field]: value };
    updateFormData("roadmap", newRoadmap);
  };

  const removeMilestone = (index: number) => {
    const newRoadmap = formData.roadmap.filter((_, i) => i !== index);
    updateFormData("roadmap", newRoadmap);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      if (!formData.orbitName || !formData.orbitOwner || !formData.sigName) {
        toast.error("Please fill in all required fields");
        return;
      }

      if (
        !formData.declAccuracy ||
        !formData.declCompliance ||
        !formData.declTransparency
      ) {
        toast.error("All declarations must be confirmed");
        return;
      }

      // Generate blueprint hash
      const blueprintData = JSON.stringify(formData.blueprints);
      const hash = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(blueprintData),
      );
      const hashArray = Array.from(new Uint8Array(hash));
      const hashHex = hashArray
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("");

      updateFormData("blueprintHash", hashHex.substring(0, 12));

      const orbitData = {
        ...formData,
        signatureData: signatureRef.current?.getSignatureData(),
        blueprintHash: hashHex.substring(0, 12),
      };

      // Here you would normally send to backend
      console.log("Orbit submission:", orbitData);

      toast.success("Codex Orbit submitted successfully!", {
        description: "Your BlueLights blueprint has been registered",
      });
    } catch (error) {
      console.error("Error submitting Codex Orbit:", error);
      toast.error("Failed to submit Codex Orbit");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem("codex-orbits-draft", JSON.stringify(formData));
    toast.success("Draft saved locally");
  };

  const handleLoadDraft = () => {
    const draft = localStorage.getItem("codex-orbits-draft");
    if (draft) {
      setFormData(JSON.parse(draft));
      toast.success("Draft loaded");
    } else {
      toast.error("No draft found");
    }
  };

  const handleExportJSON = async () => {
    const exportData = {
      meta: {
        generated_at: new Date().toISOString(),
        template: "codex-orbits-bluelights-blueprints_v1",
        blueprint_hash: formData.blueprintHash,
      },
      orbit: formData,
      signature: {
        drawn_signature_png: signatureRef.current?.getSignatureData(),
      },
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Codex_Orbit_BlueLights_Submission.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    if (
      confirm("Are you sure you want to reset the form? All data will be lost.")
    ) {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AppNavigation />

      <div className="container mx-auto py-8 px-4 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-primary/10 border-2 border-primary/20">
              <Orbit className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              EU-Union Codex Orbits
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            BlueLights Blueprints — Konformitäts-Formulare für resonanzfähige
            EU-kompatible Projekte
          </p>
          <div className="flex gap-2 justify-center mt-4">
            <Badge className="bg-primary/10 text-primary border-primary/30">
              BlueLights
            </Badge>
            <Badge className="bg-yellow-500/10 text-yellow-600 border-yellow-500/30">
              Souveränität
            </Badge>
            <Badge variant="outline">Interop</Badge>
            <Badge variant="outline">Resonanz</Badge>
          </div>
        </div>

        {/* Orbit Visualization */}
        <Card className="certificate-card mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-primary" />
              Orbit-Diagramm & Taxonomie
            </CardTitle>
            <CardDescription>
              Orbits sind Resonanz-Bahnen deiner Projekte. BlueLights steht für
              klare, auditierbare Strukturen.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col lg:flex-row gap-6 items-center">
            <div className="flex-shrink-0">
              <svg
                viewBox="0 0 240 240"
                width="240"
                height="240"
                className="drop-shadow-lg"
              >
                <defs>
                  <radialGradient id="orbitGradient" cx="50%" cy="50%" r="60%">
                    <stop offset="0%" stopColor="#dfe9ff" />
                    <stop offset="100%" stopColor="#bfd0ff" />
                  </radialGradient>
                </defs>
                <circle
                  cx="120"
                  cy="120"
                  r="118"
                  fill="url(#orbitGradient)"
                  stroke="#9bb6ff"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="90"
                  fill="none"
                  stroke="#2a6df8"
                  strokeDasharray="4 6"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="60"
                  fill="none"
                  stroke="#2a6df8"
                  strokeDasharray="2 8"
                />
                <circle
                  cx="120"
                  cy="120"
                  r="30"
                  fill="#2a6df812"
                  stroke="#2a6df8"
                />
                <text
                  x="120"
                  y="124"
                  textAnchor="middle"
                  fill="#0f3ea8"
                  fontSize="12"
                  fontWeight="700"
                >
                  CORE
                </text>
              </svg>
            </div>
            <div className="flex-1">
              <div className="form-field">
                <Label htmlFor="orbitTaxonomy">Orbit-Taxonomie</Label>
                <Textarea
                  id="orbitTaxonomy"
                  value={formData.orbitTaxonomy}
                  onChange={(e) =>
                    updateFormData("orbitTaxonomy", e.target.value)
                  }
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">
                  Passe die Ringe (Orbits) an dein Vorhaben an und verknüpfe sie
                  mit Blueprints & KPIs.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Orbit-Registry */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                Orbit-Registry (Registrierung)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-grid-3">
                <div className="form-field">
                  <Label htmlFor="orbitName" className="required">
                    Orbit-Name
                  </Label>
                  <Input
                    id="orbitName"
                    value={formData.orbitName}
                    onChange={(e) =>
                      updateFormData("orbitName", e.target.value)
                    }
                    placeholder="z. B. ORB-TRUST-01"
                    required
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="orbitLevel">Orbit-Ebene</Label>
                  <Select
                    value={formData.orbitLevel}
                    onValueChange={(value: OrbitLevel) =>
                      updateFormData("orbitLevel", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {orbitLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          <span className={level.color}>{level.label}</span> -{" "}
                          {level.description}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="form-field">
                  <Label htmlFor="orbitOwner" className="required">
                    Träger / Owner
                  </Label>
                  <Input
                    id="orbitOwner"
                    value={formData.orbitOwner}
                    onChange={(e) =>
                      updateFormData("orbitOwner", e.target.value)
                    }
                    placeholder="Organisation / Programm"
                    required
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="orbitGoal">Ziel & Resonanz-Bild</Label>
                  <Textarea
                    id="orbitGoal"
                    value={formData.orbitGoal}
                    onChange={(e) =>
                      updateFormData("orbitGoal", e.target.value)
                    }
                    placeholder="Poetisch-präzise Wirkung: wem dient dieser Orbit, wie klingt er nach?"
                    rows={3}
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="orbitScope">Scope & Grenzen</Label>
                  <Textarea
                    id="orbitScope"
                    value={formData.orbitScope}
                    onChange={(e) =>
                      updateFormData("orbitScope", e.target.value)
                    }
                    placeholder="Gültiger Anwendungsbereich, Annahmen, Ausschlüsse"
                    rows={3}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* BlueLights-Blueprints */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                BlueLights-Blueprints (Anhängen & Versionieren)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {formData.blueprints.map((blueprint, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg bg-muted/20"
                  >
                    <div className="form-grid grid-cols-4 gap-3">
                      <div className="form-field">
                        <Label>Blueprint-ID</Label>
                        <Input
                          value={blueprint.id}
                          onChange={(e) =>
                            updateBlueprint(index, "id", e.target.value)
                          }
                          placeholder="BL-ID-0001"
                        />
                      </div>
                      <div className="form-field">
                        <Label>Titel</Label>
                        <Input
                          value={blueprint.title}
                          onChange={(e) =>
                            updateBlueprint(index, "title", e.target.value)
                          }
                          placeholder="Sichere Identitäten (eIDAS)"
                        />
                      </div>
                      <div className="form-field">
                        <Label>Version</Label>
                        <Input
                          value={blueprint.version}
                          onChange={(e) =>
                            updateBlueprint(index, "version", e.target.value)
                          }
                          placeholder="1.0"
                        />
                      </div>
                      <div className="form-field">
                        <Label>Geltungsbereich</Label>
                        <div className="flex gap-2">
                          <Input
                            value={blueprint.scope}
                            onChange={(e) =>
                              updateBlueprint(index, "scope", e.target.value)
                            }
                            placeholder="IDENTITY/CORE"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => removeBlueprint(index)}
                          >
                            −
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" onClick={addBlueprint}>
                + Blueprint
              </Button>
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="blueprintNotes">Blueprint-Hinweise</Label>
                  <Textarea
                    id="blueprintNotes"
                    value={formData.blueprintNotes}
                    onChange={(e) =>
                      updateFormData("blueprintNotes", e.target.value)
                    }
                    placeholder="Abhängigkeiten, Referenzen, Migrationspfade"
                    rows={3}
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="blueprintHash">
                    Blueprint-Fingerprint (SHA-256 / kurz)
                  </Label>
                  <Input
                    id="blueprintHash"
                    value={formData.blueprintHash}
                    readOnly
                    placeholder="wird bei Export berechnet"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Konformität */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Konformität · Rechts- & Ethik-Check
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="dsgvo"
                    checked={formData.dsgvo}
                    onCheckedChange={(checked) =>
                      updateFormData("dsgvo", checked)
                    }
                  />
                  <Label htmlFor="dsgvo">DSGVO</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="aiAct"
                    checked={formData.aiAct}
                    onCheckedChange={(checked) =>
                      updateFormData("aiAct", checked)
                    }
                  />
                  <Label htmlFor="aiAct">AI-Act</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="eidas"
                    checked={formData.eidas}
                    onCheckedChange={(checked) =>
                      updateFormData("eidas", checked)
                    }
                  />
                  <Label htmlFor="eidas">eIDAS (QES/AES/SES)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="nis2"
                    checked={formData.nis2}
                    onCheckedChange={(checked) =>
                      updateFormData("nis2", checked)
                    }
                  />
                  <Label htmlFor="nis2">NIS2</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="iso27001"
                    checked={formData.iso27001}
                    onCheckedChange={(checked) =>
                      updateFormData("iso27001", checked)
                    }
                  />
                  <Label htmlFor="iso27001">ISO/IEC 27001</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="en301549"
                    checked={formData.en301549}
                    onCheckedChange={(checked) =>
                      updateFormData("en301549", checked)
                    }
                  />
                  <Label htmlFor="en301549">EN 301 549 / WCAG</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="etsi"
                    checked={formData.etsi}
                    onCheckedChange={(checked) =>
                      updateFormData("etsi", checked)
                    }
                  />
                  <Label htmlFor="etsi">ETSI (eDelivery/AS4)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="dcatAp"
                    checked={formData.dcatAp}
                    onCheckedChange={(checked) =>
                      updateFormData("dcatAp", checked)
                    }
                  />
                  <Label htmlFor="dcatAp">DCAT-AP / Datenräume (Gaia-X)</Label>
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="dpo">Datenschutz (DPO)</Label>
                  <Input
                    id="dpo"
                    value={formData.dpo}
                    onChange={(e) => updateFormData("dpo", e.target.value)}
                    placeholder="Name / Kontakt"
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="legalNotes">
                    Rechtliche Hinweise / DPIA-Status
                  </Label>
                  <Textarea
                    id="legalNotes"
                    value={formData.legalNotes}
                    onChange={(e) =>
                      updateFormData("legalNotes", e.target.value)
                    }
                    placeholder="DPIA, Auftragsverarbeitung, Schrems-II-Bewertungen"
                    rows={2}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* KPIs, Resonanz & Nachhaltigkeit */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                KPIs, Resonanz & Nachhaltigkeit
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="kpiWirkung">KPIs Wirkung</Label>
                  <Textarea
                    id="kpiWirkung"
                    value={formData.kpiWirkung}
                    onChange={(e) =>
                      updateFormData("kpiWirkung", e.target.value)
                    }
                    placeholder="Zugang, Qualität, Sicherheit"
                    rows={3}
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="kpiResonanz">KPIs Resonanz</Label>
                  <Textarea
                    id="kpiResonanz"
                    value={formData.kpiResonanz}
                    onChange={(e) =>
                      updateFormData("kpiResonanz", e.target.value)
                    }
                    placeholder="Vertrauen, Teilhabe, kulturelle Passung"
                    rows={3}
                  />
                </div>
              </div>
              <div className="form-field">
                <Label htmlFor="sustainability">Nachhaltigkeit</Label>
                <Textarea
                  id="sustainability"
                  value={formData.sustainability}
                  onChange={(e) =>
                    updateFormData("sustainability", e.target.value)
                  }
                  placeholder="Energieverbrauch, CO₂-Fußabdruck, Lebenszyklus-Kosten"
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* Risiken & Roadmap */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                Risiken & Roadmap
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h4 className="font-semibold mb-3">Risiken</h4>
                <div className="space-y-3">
                  {formData.risks.map((risk, index) => (
                    <div
                      key={index}
                      className="p-4 border rounded-lg bg-muted/20"
                    >
                      <div className="form-grid grid-cols-4 gap-3">
                        <div className="form-field">
                          <Label>Risiko</Label>
                          <Input
                            value={risk.risk}
                            onChange={(e) =>
                              updateRisk(index, "risk", e.target.value)
                            }
                            placeholder="Vendor-Lock-in"
                          />
                        </div>
                        <div className="form-field">
                          <Label>Schwere</Label>
                          <Input
                            value={risk.severity}
                            onChange={(e) =>
                              updateRisk(index, "severity", e.target.value)
                            }
                            placeholder="hoch/mittel/niedrig"
                          />
                        </div>
                        <div className="form-field">
                          <Label>Wahrscheinlichkeit</Label>
                          <Input
                            value={risk.probability}
                            onChange={(e) =>
                              updateRisk(index, "probability", e.target.value)
                            }
                            placeholder="hoch/mittel/niedrig"
                          />
                        </div>
                        <div className="form-field">
                          <Label>Mitigation</Label>
                          <div className="flex gap-2">
                            <Input
                              value={risk.mitigation}
                              onChange={(e) =>
                                updateRisk(index, "mitigation", e.target.value)
                              }
                              placeholder="Standardisierung, Exit-Plan"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeRisk(index)}
                            >
                              −
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={addRisk}
                  className="mt-3"
                >
                  + Risiko
                </Button>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Meilensteine</h4>
                <div className="space-y-3">
                  {formData.roadmap.map((milestone, index) => (
                    <div
                      key={index}
                      className="p-4 border rounded-lg bg-muted/20"
                    >
                      <div className="form-grid grid-cols-4 gap-3">
                        <div className="form-field">
                          <Label>Meilenstein</Label>
                          <Input
                            value={milestone.milestone}
                            onChange={(e) =>
                              updateMilestone(
                                index,
                                "milestone",
                                e.target.value,
                              )
                            }
                            placeholder="M1 – Architektur"
                          />
                        </div>
                        <div className="form-field">
                          <Label>Ergebnis</Label>
                          <Input
                            value={milestone.result}
                            onChange={(e) =>
                              updateMilestone(index, "result", e.target.value)
                            }
                            placeholder="Blueprint v1.0"
                          />
                        </div>
                        <div className="form-field">
                          <Label>Termin</Label>
                          <Input
                            type="date"
                            value={milestone.date}
                            onChange={(e) =>
                              updateMilestone(index, "date", e.target.value)
                            }
                          />
                        </div>
                        <div className="form-field">
                          <Label>Verantwortung</Label>
                          <div className="flex gap-2">
                            <Input
                              value={milestone.responsibility}
                              onChange={(e) =>
                                updateMilestone(
                                  index,
                                  "responsibility",
                                  e.target.value,
                                )
                              }
                              placeholder="Lead"
                            />
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => removeMilestone(index)}
                            >
                              −
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  onClick={addMilestone}
                  className="mt-3"
                >
                  + Meilenstein
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Anhänge */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Anhänge (Links)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="form-field">
                <Label htmlFor="attachments">Anhänge</Label>
                <Textarea
                  id="attachments"
                  value={formData.attachments}
                  onChange={(e) =>
                    updateFormData("attachments", e.target.value)
                  }
                  placeholder="Repos, Architektur-Dokumente, DPIA, Verträge, Pilotberichte, Audits"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Unterzeichnung */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Unterzeichnung (E-ID)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="sigName" className="required">
                    Name
                  </Label>
                  <Input
                    id="sigName"
                    value={formData.sigName}
                    onChange={(e) => updateFormData("sigName", e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="sigRole">Rolle</Label>
                  <Input
                    id="sigRole"
                    value={formData.sigRole}
                    onChange={(e) => updateFormData("sigRole", e.target.value)}
                    placeholder="Orbit-Koordination"
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="sigOrg">Organisation</Label>
                  <Input
                    id="sigOrg"
                    value={formData.sigOrg}
                    onChange={(e) => updateFormData("sigOrg", e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="sigEid">eID-Methode</Label>
                  <Select
                    value={formData.sigEid}
                    onValueChange={(value: EIDMethod) =>
                      updateFormData("sigEid", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="QES">
                        QES (qualifizierte elektronische Signatur)
                      </SelectItem>
                      <SelectItem value="AES">
                        AES (fortgeschrittene elektronische Signatur)
                      </SelectItem>
                      <SelectItem value="SES">
                        SES (einfache elektronische Signatur)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="form-grid-3">
                <div className="form-field">
                  <Label htmlFor="sigIssuer">Zertifikats-Issuer</Label>
                  <Input
                    id="sigIssuer"
                    value={formData.sigIssuer}
                    onChange={(e) =>
                      updateFormData("sigIssuer", e.target.value)
                    }
                    placeholder="Vertrauensdiensteanbieter"
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="sigSerial">Zertifikats-Seriennummer</Label>
                  <Input
                    id="sigSerial"
                    value={formData.sigSerial}
                    onChange={(e) =>
                      updateFormData("sigSerial", e.target.value)
                    }
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="sigCountry">Mitgliedstaat</Label>
                  <Input
                    id="sigCountry"
                    value={formData.sigCountry}
                    onChange={(e) =>
                      updateFormData("sigCountry", e.target.value)
                    }
                    placeholder="DE / FR / ES ..."
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="sigPlace">Ort</Label>
                  <Input
                    id="sigPlace"
                    value={formData.sigPlace}
                    onChange={(e) => updateFormData("sigPlace", e.target.value)}
                    placeholder="Stadt, Land"
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="sigDate">Datum</Label>
                  <Input
                    id="sigDate"
                    type="date"
                    value={formData.sigDate}
                    onChange={(e) => updateFormData("sigDate", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <Label>Handschriftzug (optional)</Label>
                <SignatureCanvas
                  ref={signatureRef}
                  width={700}
                  height={200}
                  className="w-full"
                />
              </div>

              <div className="space-y-3">
                <Label>Erklärungen</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="declAccuracy"
                      checked={formData.declAccuracy}
                      onCheckedChange={(checked) =>
                        updateFormData("declAccuracy", checked)
                      }
                      required
                    />
                    <Label htmlFor="declAccuracy" className="required">
                      Richtigkeit der Angaben
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="declCompliance"
                      checked={formData.declCompliance}
                      onCheckedChange={(checked) =>
                        updateFormData("declCompliance", checked)
                      }
                      required
                    />
                    <Label htmlFor="declCompliance" className="required">
                      Einhaltung der Rechts-/Ethik-Kriterien
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="declTransparency"
                      checked={formData.declTransparency}
                      onCheckedChange={(checked) =>
                        updateFormData("declTransparency", checked)
                      }
                      required
                    />
                    <Label htmlFor="declTransparency" className="required">
                      Auditierbarkeit, Transparenz & Remediation
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <Card className="bg-muted/20">
            <CardContent className="pt-6">
              <div className="flex flex-wrap gap-4 justify-between">
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSaveDraft}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    Zwischenspeichern
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLoadDraft}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Laden
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrint}
                    className="flex items-center gap-2 print-hidden"
                  >
                    <Printer className="h-4 w-4" />
                    Drucken / PDF
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleExportJSON}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Exportieren (.json)
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    className="flex items-center gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Zurücksetzen
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex items-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Clock className="h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-4 w-4" />
                        Submit Orbit
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground mt-8">
          Dieses Template ist ein technisches Werkzeug für die EU-konforme
          Projekt-Dokumentation und -Registrierung.
        </div>
      </div>
    </div>
  );
}

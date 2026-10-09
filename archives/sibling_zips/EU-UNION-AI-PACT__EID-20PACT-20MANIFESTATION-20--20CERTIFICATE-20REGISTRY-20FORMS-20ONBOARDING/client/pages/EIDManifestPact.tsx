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
import { MatrixWave } from "@/components/MatrixWave";
import { ShootingStars } from "@/components/ShootingStars";
import {
  FileText,
  Heart,
  Target,
  Lightbulb,
  TrendingUp,
  CheckCircle,
  BookOpen,
  Sparkles,
  ArrowRight,
  Clock,
  Download,
  Save,
  Shield,
  Globe,
  Users,
  Eye,
  Crown,
  Zap,
  PenTool,
  Calendar,
  Award,
  Building,
  Euro,
  Printer,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";

type VerpflichtungsGrad = "basis" | "erweitert" | "radikal";
type EIDMethod = "QES" | "AES" | "SES";

interface EIDManifestFormData {
  // A. Identität
  nameOrganisation: string;
  ansprechpartner: string;
  vertretungsbefugnis: string;
  kontakt: string;
  adresse: string;

  // B. Vision
  visionStatement: string;

  // C. Resonanz-Statement
  resonanzStatement: string;

  // D. Beitrag zum Ganzen
  beitragArt: string;

  // E. Wirkungshypothesen
  hypothesen: string;
  experimente: string;
  resonanzindikatoren: string;

  // F. Verpflichtungsgrad
  verpflichtungsgrad: VerpflichtungsGrad;

  // G. Schutz- & Ethikklauseln
  menschenwuerde: boolean;
  datenschutz: boolean;
  interessenkonflikte: boolean;
  folgenabschaetzung: boolean;
  kurzbegründung: string;

  // H. Zeitfenster & Meilensteine
  start: string;
  ende: string;
  meilenstein30: string;
  meilenstein60: string;
  meilenstein90: string;

  // I. Ressourcen
  team: string;
  budget: string;
  raeume: string;

  // J. Öffentliche Erklärung
  oeffentlicheErklaerung: string;

  // K. Unterschriften
  ort: string;
  datum: string;
  unterzeichnende1Name: string;
  unterzeichnende1Rolle: string;
  unterzeichnende2Name: string;
  unterzeichnende2Rolle: string;
  stewardName: string;
  hueterinnen: string[];

  // eID Signatur Details
  eidMethod: EIDMethod;
  zertifikatsIssuer: string;
  zertifikatsSerial: string;
  mitgliedstaat: string;
  signaturOrt: string;
}

const verpflichtungsGradOptions = [
  {
    value: "basis" as VerpflichtungsGrad,
    label: "Basis",
    description: "Umsetzung im eigenen Wirkbereich, Offenlegung der Learnings",
    color: "text-green-600 bg-green-50 border-green-200",
  },
  {
    value: "erweitert" as VerpflichtungsGrad,
    label: "Erweitert",
    description: "Zusätzlich Commons-Beitrag ≥ 10% der Projektzeit/-mittel",
    color: "text-blue-600 bg-blue-50 border-blue-200",
  },
  {
    value: "radikal" as VerpflichtungsGrad,
    label: "Radikal",
    description:
      "Design als Commons-First; Ergebnisse standardisiert frei nutzbar",
    color: "text-purple-600 bg-purple-50 border-purple-200",
  },
];

const eidMethods = [
  {
    value: "QES" as EIDMethod,
    label: "QES (qualifizierte elektronische Signatur)",
  },
  {
    value: "AES" as EIDMethod,
    label: "AES (fortgeschrittene elektronische Signatur)",
  },
  { value: "SES" as EIDMethod, label: "SES (einfache elektronische Signatur)" },
];

export default function EIDManifestPact() {
  const signatureRef = useRef<SignatureCanvasRef>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<EIDManifestFormData>({
    nameOrganisation: "",
    ansprechpartner: "",
    vertretungsbefugnis: "",
    kontakt: "",
    adresse: "",
    visionStatement: "",
    resonanzStatement: "",
    beitragArt: "",
    hypothesen: "",
    experimente: "",
    resonanzindikatoren: "",
    verpflichtungsgrad: "basis",
    menschenwuerde: false,
    datenschutz: false,
    interessenkonflikte: false,
    folgenabschaetzung: false,
    kurzbegründung: "",
    start: new Date().toISOString().split("T")[0],
    ende: "",
    meilenstein30: "",
    meilenstein60: "",
    meilenstein90: "",
    team: "",
    budget: "",
    raeume: "",
    oeffentlicheErklaerung: "",
    ort: "",
    datum: new Date().toISOString().split("T")[0],
    unterzeichnende1Name: "",
    unterzeichnende1Rolle: "",
    unterzeichnende2Name: "",
    unterzeichnende2Rolle: "",
    stewardName: "",
    hueterinnen: ["", "", "", "", "", "", ""],
    eidMethod: "QES",
    zertifikatsIssuer: "",
    zertifikatsSerial: "",
    mitgliedstaat: "DE",
    signaturOrt: "",
  });

  const updateFormData = (field: keyof EIDManifestFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const updateHueterin = (index: number, value: string) => {
    const newHueterinnen = [...formData.hueterinnen];
    newHueterinnen[index] = value;
    updateFormData("hueterinnen", newHueterinnen);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      const requiredFields = [
        "nameOrganisation",
        "ansprechpartner",
        "kontakt",
        "visionStatement",
        "resonanzStatement",
        "beitragArt",
        "hypothesen",
        "start",
        "unterzeichnende1Name",
        "stewardName",
      ];

      const missingFields = requiredFields.filter(
        (field) => !formData[field as keyof EIDManifestFormData],
      );

      if (missingFields.length > 0) {
        toast.error(
          `Please fill in all required fields: ${missingFields.join(", ")}`,
        );
        return;
      }

      if (!formData.menschenwuerde || !formData.datenschutz) {
        toast.error("Schutz- & Ethikklauseln müssen bestätigt werden");
        return;
      }

      // Create manifest pact
      const manifestData = {
        ...formData,
        signatureData: signatureRef.current?.getSignatureData(),
      };

      const response = await fetch("/api/manifest-pacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(manifestData),
      });

      if (!response.ok) {
        throw new Error("Failed to submit EID Manifest Pact");
      }

      toast.success("EID Manifest Pact submitted successfully!", {
        description:
          "Your commitment to the Verwirklichungspakt has been recorded",
      });

      // Reset form
      setFormData({
        nameOrganisation: "",
        ansprechpartner: "",
        vertretungsbefugnis: "",
        kontakt: "",
        adresse: "",
        visionStatement: "",
        resonanzStatement: "",
        beitragArt: "",
        hypothesen: "",
        experimente: "",
        resonanzindikatoren: "",
        verpflichtungsgrad: "basis",
        menschenwuerde: false,
        datenschutz: false,
        interessenkonflikte: false,
        folgenabschaetzung: false,
        kurzbegründung: "",
        start: new Date().toISOString().split("T")[0],
        ende: "",
        meilenstein30: "",
        meilenstein60: "",
        meilenstein90: "",
        team: "",
        budget: "",
        raeume: "",
        oeffentlicheErklaerung: "",
        ort: "",
        datum: new Date().toISOString().split("T")[0],
        unterzeichnende1Name: "",
        unterzeichnende1Rolle: "",
        unterzeichnende2Name: "",
        unterzeichnende2Rolle: "",
        stewardName: "",
        hueterinnen: ["", "", "", "", "", "", ""],
        eidMethod: "QES",
        zertifikatsIssuer: "",
        zertifikatsSerial: "",
        mitgliedstaat: "DE",
        signaturOrt: "",
      });
      signatureRef.current?.clearSignature();
    } catch (error) {
      console.error("Error submitting EID Manifest Pact:", error);
      toast.error("Failed to submit EID Manifest Pact");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem("eid-manifest-pact-draft", JSON.stringify(formData));
    toast.success("Draft saved locally");
  };

  const handleLoadDraft = () => {
    const draft = localStorage.getItem("eid-manifest-pact-draft");
    if (draft) {
      setFormData(JSON.parse(draft));
      toast.success("Draft loaded");
    } else {
      toast.error("No draft found");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleReset = () => {
    if (
      confirm("Are you sure you want to reset the form? All data will be lost.")
    ) {
      setFormData({
        nameOrganisation: "",
        ansprechpartner: "",
        vertretungsbefugnis: "",
        kontakt: "",
        adresse: "",
        visionStatement: "",
        resonanzStatement: "",
        beitragArt: "",
        hypothesen: "",
        experimente: "",
        resonanzindikatoren: "",
        verpflichtungsgrad: "basis",
        menschenwuerde: false,
        datenschutz: false,
        interessenkonflikte: false,
        folgenabschaetzung: false,
        kurzbegründung: "",
        start: new Date().toISOString().split("T")[0],
        ende: "",
        meilenstein30: "",
        meilenstein60: "",
        meilenstein90: "",
        team: "",
        budget: "",
        raeume: "",
        oeffentlicheErklaerung: "",
        ort: "",
        datum: new Date().toISOString().split("T")[0],
        unterzeichnende1Name: "",
        unterzeichnende1Rolle: "",
        unterzeichnende2Name: "",
        unterzeichnende2Rolle: "",
        stewardName: "",
        hueterinnen: ["", "", "", "", "", "", ""],
        eidMethod: "QES",
        zertifikatsIssuer: "",
        zertifikatsSerial: "",
        mitgliedstaat: "DE",
        signaturOrt: "",
      });
      signatureRef.current?.clearSignature();
      toast.success("Form reset");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5 relative overflow-hidden">
      <MatrixWave className="opacity-20" />
      <ShootingStars />
      <AppNavigation />

      <div className="container mx-auto py-8 px-4 max-w-5xl relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-primary/10 border-2 border-primary/20">
              <Crown className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              EID PACT MANIFEST
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Der Verwirklichungspakt: Manifest für eine schöpferische Zukunft
          </p>
          <div className="mt-4">
            <Badge variant="outline" className="text-sm px-4 py-2">
              Motto: Alles Wirkliche war einmal Vision. Alles Wirksame bleibt in
              Resonanz.
            </Badge>
          </div>
        </div>

        {/* Manifest Präambel */}
        <Card className="certificate-card mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Heart className="h-6 w-6 text-primary" />
              Präambel
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              Wir, die Unterzeichnenden, schließen diesen Verwirklichungspakt
              als Eid mit der Zukunft. Er bindet uns nicht nur an Ziele, Budgets
              und Technologien, sondern an Sinn, Verantwortung und Resonanz. Wir
              verstehen Wirklichkeit als Werden und verpflichten uns, Visionen
              so zu verwirklichen, dass sie bedeutsam, verbunden und
              verantwortet sind.
            </p>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* A. Identität */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5 text-primary" />
                A. Identität
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="nameOrganisation" className="required">
                    Name / Organisation
                  </Label>
                  <Input
                    id="nameOrganisation"
                    value={formData.nameOrganisation}
                    onChange={(e) =>
                      updateFormData("nameOrganisation", e.target.value)
                    }
                    required
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="ansprechpartner" className="required">
                    Ansprechpartner:in / Rolle
                  </Label>
                  <Input
                    id="ansprechpartner"
                    value={formData.ansprechpartner}
                    onChange={(e) =>
                      updateFormData("ansprechpartner", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="vertretungsbefugnis">
                    Vertretungsbefugnis (falls juristische Person)
                  </Label>
                  <Input
                    id="vertretungsbefugnis"
                    value={formData.vertretungsbefugnis}
                    onChange={(e) =>
                      updateFormData("vertretungsbefugnis", e.target.value)
                    }
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="kontakt" className="required">
                    Kontakt (E-Mail/Telefon)
                  </Label>
                  <Input
                    id="kontakt"
                    value={formData.kontakt}
                    onChange={(e) => updateFormData("kontakt", e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="form-field">
                <Label htmlFor="adresse">Adresse / Sitz</Label>
                <Input
                  id="adresse"
                  value={formData.adresse}
                  onChange={(e) => updateFormData("adresse", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* B. Vision */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" />
                B. Vision (in einem Satz – max. 140 Zeichen)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="form-field">
                <Label htmlFor="visionStatement" className="required">
                  Vision Statement
                </Label>
                <Textarea
                  id="visionStatement"
                  value={formData.visionStatement}
                  onChange={(e) =>
                    updateFormData("visionStatement", e.target.value)
                  }
                  maxLength={140}
                  rows={3}
                  required
                />
                <div className="text-xs text-muted-foreground text-right">
                  {formData.visionStatement.length}/140 Zeichen
                </div>
              </div>
            </CardContent>
          </Card>

          {/* C. Resonanz-Statement */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                C. Resonanz-Statement (Wen berührt es? Was verbindet es? Was
                bleibt?)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="form-field">
                <Label htmlFor="resonanzStatement" className="required">
                  Resonanz Statement
                </Label>
                <Textarea
                  id="resonanzStatement"
                  value={formData.resonanzStatement}
                  onChange={(e) =>
                    updateFormData("resonanzStatement", e.target.value)
                  }
                  rows={4}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* D. Beitrag zum Ganzen */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                D. Beitrag zum Ganzen (Commons/Öffentliches Gut)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="form-field">
                <Label htmlFor="beitragArt" className="required">
                  Art des Beitrags (z. B. Open Knowledge, Open Code, Standard,
                  Raum, Mentoring)
                </Label>
                <Textarea
                  id="beitragArt"
                  value={formData.beitragArt}
                  onChange={(e) => updateFormData("beitragArt", e.target.value)}
                  rows={3}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* E. Wirkungshypothesen & Messweise */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                E. Wirkungshypothesen & Messweise
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-field">
                <Label htmlFor="hypothesen" className="required">
                  Hypothese(n)
                </Label>
                <Textarea
                  id="hypothesen"
                  value={formData.hypothesen}
                  onChange={(e) => updateFormData("hypothesen", e.target.value)}
                  rows={3}
                  required
                />
              </div>
              <div className="form-field">
                <Label htmlFor="experimente">Experimente/Prototypen</Label>
                <Textarea
                  id="experimente"
                  value={formData.experimente}
                  onChange={(e) =>
                    updateFormData("experimente", e.target.value)
                  }
                  rows={3}
                />
              </div>
              <div className="form-field">
                <Label htmlFor="resonanzindikatoren">
                  Resonanzindikatoren (Tiefe/Weite/Dauer/Integrität) & Erhebung
                </Label>
                <Textarea
                  id="resonanzindikatoren"
                  value={formData.resonanzindikatoren}
                  onChange={(e) =>
                    updateFormData("resonanzindikatoren", e.target.value)
                  }
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* F. Verpflichtungsgrad */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                F. Verpflichtungsgrad (bitte ankreuzen)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {verpflichtungsGradOptions.map((option) => (
                  <div
                    key={option.value}
                    className={cn(
                      "flex items-start space-x-3 p-4 rounded-lg border-2 cursor-pointer transition-all",
                      formData.verpflichtungsgrad === option.value
                        ? option.color
                        : "border-muted bg-muted/20 hover:bg-muted/40",
                    )}
                    onClick={() =>
                      updateFormData("verpflichtungsgrad", option.value)
                    }
                  >
                    <input
                      type="radio"
                      checked={formData.verpflichtungsgrad === option.value}
                      onChange={() =>
                        updateFormData("verpflichtungsgrad", option.value)
                      }
                      className="mt-0.5"
                    />
                    <div className="flex-1">
                      <div className="font-semibold">{option.label}</div>
                      <div className="text-sm text-muted-foreground">
                        {option.description}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* G. Schutz- & Ethikklauseln */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                G. Schutz- & Ethikklauseln
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="menschenwuerde"
                    checked={formData.menschenwuerde}
                    onCheckedChange={(checked) =>
                      updateFormData("menschenwuerde", checked)
                    }
                    required
                  />
                  <Label htmlFor="menschenwuerde" className="required">
                    Menschenwürde, Mitwelt, Teilhabe gesichert (V6)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="datenschutz"
                    checked={formData.datenschutz}
                    onCheckedChange={(checked) =>
                      updateFormData("datenschutz", checked)
                    }
                    required
                  />
                  <Label htmlFor="datenschutz" className="required">
                    Datenschutz/Datensouveränität gewahrt
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="interessenkonflikte"
                    checked={formData.interessenkonflikte}
                    onCheckedChange={(checked) =>
                      updateFormData("interessenkonflikte", checked)
                    }
                  />
                  <Label htmlFor="interessenkonflikte">
                    Interessenkonflikte offengelegt
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="folgenabschaetzung"
                    checked={formData.folgenabschaetzung}
                    onCheckedChange={(checked) =>
                      updateFormData("folgenabschaetzung", checked)
                    }
                  />
                  <Label htmlFor="folgenabschaetzung">
                    Folgenabschätzung dokumentiert (ökologisch/sozial)
                  </Label>
                </div>
              </div>
              <div className="form-field">
                <Label htmlFor="kurzbegründung">Kurzbegründung</Label>
                <Textarea
                  id="kurzbegründung"
                  value={formData.kurzbegründung}
                  onChange={(e) =>
                    updateFormData("kurzbegründung", e.target.value)
                  }
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* H. Zeitfenster & Meilensteine */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                H. Zeitfenster & Meilensteine
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="start" className="required">
                    Start
                  </Label>
                  <Input
                    id="start"
                    type="date"
                    value={formData.start}
                    onChange={(e) => updateFormData("start", e.target.value)}
                    required
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="ende">Ende (voraussichtlich)</Label>
                  <Input
                    id="ende"
                    type="date"
                    value={formData.ende}
                    onChange={(e) => updateFormData("ende", e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="font-semibold">30/60/90 Tage Meilensteine:</h4>
                <div className="form-field">
                  <Label htmlFor="meilenstein30">30 Tage</Label>
                  <Input
                    id="meilenstein30"
                    value={formData.meilenstein30}
                    onChange={(e) =>
                      updateFormData("meilenstein30", e.target.value)
                    }
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="meilenstein60">60 Tage</Label>
                  <Input
                    id="meilenstein60"
                    value={formData.meilenstein60}
                    onChange={(e) =>
                      updateFormData("meilenstein60", e.target.value)
                    }
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="meilenstein90">90 Tage</Label>
                  <Input
                    id="meilenstein90"
                    value={formData.meilenstein90}
                    onChange={(e) =>
                      updateFormData("meilenstein90", e.target.value)
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* I. Ressourcen */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Euro className="h-5 w-5 text-primary" />
                I. Ressourcen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-field">
                <Label htmlFor="team">Team (Namen/Rollen)</Label>
                <Textarea
                  id="team"
                  value={formData.team}
                  onChange={(e) => updateFormData("team", e.target.value)}
                  rows={3}
                />
              </div>
              <div className="form-field">
                <Label htmlFor="budget">Budget/Quelle</Label>
                <Textarea
                  id="budget"
                  value={formData.budget}
                  onChange={(e) => updateFormData("budget", e.target.value)}
                  rows={2}
                />
              </div>
              <div className="form-field">
                <Label htmlFor="raeume">Räume/Infra/Partner</Label>
                <Textarea
                  id="raeume"
                  value={formData.raeume}
                  onChange={(e) => updateFormData("raeume", e.target.value)}
                  rows={2}
                />
              </div>
            </CardContent>
          </Card>

          {/* J. Öffentliche Erklärung */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                J. Öffentliche Erklärung (zur Veröffentlichung in 2-3 Sätzen)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="form-field">
                <Label htmlFor="oeffentlicheErklaerung">
                  Öffentliche Erklärung
                </Label>
                <Textarea
                  id="oeffentlicheErklaerung"
                  value={formData.oeffentlicheErklaerung}
                  onChange={(e) =>
                    updateFormData("oeffentlicheErklaerung", e.target.value)
                  }
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* K. Unterschriften */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenTool className="h-5 w-5 text-primary" />
                K. Unterschriften
              </CardTitle>
              <CardDescription>
                Mit der Unterzeichnung bekräftigen die Unterzeichnenden den Eid
                und die Leitprinzipien dieses Verwirklichungspaktes und
                verpflichten sich zur Umsetzung der Verpflichtungen in der
                Praxis.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="ort">Ort</Label>
                  <Input
                    id="ort"
                    value={formData.ort}
                    onChange={(e) => updateFormData("ort", e.target.value)}
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="datum">Datum</Label>
                  <Input
                    id="datum"
                    type="date"
                    value={formData.datum}
                    onChange={(e) => updateFormData("datum", e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Unterzeichnende</h4>
                <div className="form-grid">
                  <div className="form-field">
                    <Label htmlFor="unterzeichnende1Name" className="required">
                      Unterzeichnende 1 - Name
                    </Label>
                    <Input
                      id="unterzeichnende1Name"
                      value={formData.unterzeichnende1Name}
                      onChange={(e) =>
                        updateFormData("unterzeichnende1Name", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <Label htmlFor="unterzeichnende1Rolle">Rolle</Label>
                    <Input
                      id="unterzeichnende1Rolle"
                      value={formData.unterzeichnende1Rolle}
                      onChange={(e) =>
                        updateFormData("unterzeichnende1Rolle", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <Label htmlFor="unterzeichnende2Name">
                      Unterzeichnende 2 - Name
                    </Label>
                    <Input
                      id="unterzeichnende2Name"
                      value={formData.unterzeichnende2Name}
                      onChange={(e) =>
                        updateFormData("unterzeichnende2Name", e.target.value)
                      }
                    />
                  </div>
                  <div className="form-field">
                    <Label htmlFor="unterzeichnende2Rolle">Rolle</Label>
                    <Input
                      id="unterzeichnende2Rolle"
                      value={formData.unterzeichnende2Rolle}
                      onChange={(e) =>
                        updateFormData("unterzeichnende2Rolle", e.target.value)
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Steward (Integrität)</h4>
                <div className="form-field">
                  <Label htmlFor="stewardName" className="required">
                    Steward Name
                  </Label>
                  <Input
                    id="stewardName"
                    value={formData.stewardName}
                    onChange={(e) =>
                      updateFormData("stewardName", e.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Rat der Hüter:innen (3-7)</h4>
                <div className="grid grid-cols-2 gap-4">
                  {formData.hueterinnen.map((hüterin, index) => (
                    <div key={index} className="form-field">
                      <Label htmlFor={`hüterin${index + 1}`}>
                        {index + 1}) Hüter:in
                      </Label>
                      <Input
                        id={`hüterin${index + 1}`}
                        value={hüterin}
                        onChange={(e) => updateHueterin(index, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* eID Signature Details */}
              <div className="space-y-4">
                <h4 className="font-semibold">eID Signatur Details</h4>
                <div className="form-grid">
                  <div className="form-field">
                    <Label htmlFor="eidMethod">eID-Methode</Label>
                    <Select
                      value={formData.eidMethod}
                      onValueChange={(value: EIDMethod) =>
                        updateFormData("eidMethod", value)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {eidMethods.map((method) => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="form-field">
                    <Label htmlFor="mitgliedstaat">Mitgliedstaat</Label>
                    <Input
                      id="mitgliedstaat"
                      value={formData.mitgliedstaat}
                      onChange={(e) =>
                        updateFormData("mitgliedstaat", e.target.value)
                      }
                      placeholder="DE / FR / ES ..."
                    />
                  </div>
                </div>
                <div className="form-grid">
                  <div className="form-field">
                    <Label htmlFor="zertifikatsIssuer">
                      Zertifikats-Issuer
                    </Label>
                    <Input
                      id="zertifikatsIssuer"
                      value={formData.zertifikatsIssuer}
                      onChange={(e) =>
                        updateFormData("zertifikatsIssuer", e.target.value)
                      }
                      placeholder="Trust-Service-Provider"
                    />
                  </div>
                  <div className="form-field">
                    <Label htmlFor="zertifikatsSerial">
                      Zertifikats-Seriennummer
                    </Label>
                    <Input
                      id="zertifikatsSerial"
                      value={formData.zertifikatsSerial}
                      onChange={(e) =>
                        updateFormData("zertifikatsSerial", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div className="form-field">
                  <Label htmlFor="signaturOrt">Signatur Ort</Label>
                  <Input
                    id="signaturOrt"
                    value={formData.signaturOrt}
                    onChange={(e) =>
                      updateFormData("signaturOrt", e.target.value)
                    }
                    placeholder="Stadt, Land"
                  />
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Handschriftliche Signatur</Label>
                <SignatureCanvas
                  ref={signatureRef}
                  width={700}
                  height={200}
                  className="w-full"
                />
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
                    Save Draft
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleLoadDraft}
                    className="flex items-center gap-2"
                  >
                    <Download className="h-4 w-4" />
                    Load Draft
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handlePrint}
                    className="flex items-center gap-2 print-hidden"
                  >
                    <Printer className="h-4 w-4" />
                    Print / PDF
                  </Button>
                </div>

                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleReset}
                    className="flex items-center gap-2"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Reset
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
                        Submit EID Manifest Pact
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
          <p>
            Dieses Dokument darf geteilt und genutzt werden (Namensnennung
            erbeten).
          </p>
          <p>
            Anpassungen an Kontext/Branche sind willkommen, sofern
            Leitprinzipien gewahrt bleiben.
          </p>
          <p>
            Empfohlen: Veröffentlichung von Transparenzprotokollen im
            Quartalsrhythmus.
          </p>
        </div>
      </div>
    </div>
  );
}

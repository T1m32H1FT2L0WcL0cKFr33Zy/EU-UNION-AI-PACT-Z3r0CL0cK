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
  CreatePartnershipRequest,
  CreatePartnershipResponse,
  PartnershipType,
  CertificationLevel,
} from "@shared/partnerships";
import {
  Handshake,
  Building,
  FileText,
  CheckCircle,
  ArrowRight,
  Users,
  Target,
  Calendar,
  Award,
  Lightbulb,
  TrendingUp,
  Shield,
  Globe,
  Zap,
  Clock,
  Euro,
  Download,
  Save,
} from "lucide-react";
import { cn } from "@/lib/utils";

const partnershipTypes = [
  {
    value: "strategic" as PartnershipType,
    label: "Strategic Partnership",
    description: "Long-term collaboration for mutual growth",
    icon: <Target className="h-5 w-5" />,
  },
  {
    value: "technology" as PartnershipType,
    label: "Technology Partnership",
    description: "Technical collaboration and innovation",
    icon: <Lightbulb className="h-5 w-5" />,
  },
  {
    value: "marketing" as PartnershipType,
    label: "Marketing Partnership",
    description: "Joint marketing and brand collaboration",
    icon: <TrendingUp className="h-5 w-5" />,
  },
  {
    value: "research" as PartnershipType,
    label: "Research Partnership",
    description: "Academic and research collaboration",
    icon: <FileText className="h-5 w-5" />,
  },
  {
    value: "investment" as PartnershipType,
    label: "Investment Partnership",
    description: "Financial and investment opportunities",
    icon: <Building className="h-5 w-5" />,
  },
  {
    value: "distribution" as PartnershipType,
    label: "Distribution Partnership",
    description: "Channel and distribution collaboration",
    icon: <Users className="h-5 w-5" />,
  },
];

const certificationLevels = [
  {
    value: "basic" as CertificationLevel,
    label: "Basic Level",
    color: "text-green-600",
  },
  {
    value: "advanced" as CertificationLevel,
    label: "Advanced Level",
    color: "text-blue-600",
  },
  {
    value: "premium" as CertificationLevel,
    label: "Premium Level",
    color: "text-purple-600",
  },
  {
    value: "enterprise" as CertificationLevel,
    label: "Enterprise Level",
    color: "text-amber-600",
  },
];

export default function Partnerships() {
  const signatureRef = useRef<SignatureCanvasRef>(null);
  const [selectedType, setSelectedType] =
    useState<PartnershipType>("strategic");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<"proposal" | "review" | "submitted">(
    "proposal",
  );
  const [submittedPartnership, setSubmittedPartnership] = useState<any>(null);

  const [formData, setFormData] = useState({
    // Meta Information
    pactTitle: "",
    referenceCode: "",
    version: "1.0.0",
    leadOrg: "",
    domain: "",

    // Contact Information
    contactName: "",
    contactEmail: "",
    contactPhone: "",

    // Vision & Summary
    summary: "",
    vision: "",
    publicBenefit: "",

    // Legal & Ethics Compliance
    gdprCompliant: false,
    aiActCompliant: false,
    eidasCompliant: false,
    accessibilityCompliant: false,
    securityCompliant: false,
    openByDefault: false,

    // Data & Processing
    dataCategories: "",
    processing: "",

    // Architecture & Standards
    oidcCompliant: false,
    vcCompliant: false,
    as4Compliant: false,
    dcatCompliant: false,
    hl7Compliant: false,
    apiCompliant: false,
    interoperability: "",
    security: "",

    // Impact & Sustainability
    kpis: "",
    sustainability: "",

    // Budget & Timeline
    budget: "",
    timeline: "",

    // Signature
    sigName: "",
    sigRole: "",
    sigOrg: "",
    sigMethod: "QES (qualifizierte elektronische Signatur)",
    sigIssuer: "",
    sigSerial: "",
    sigCountry: "DE",
    sigPlace: "",
    sigDate: new Date().toISOString().split("T")[0],

    // Declarations
    declAccuracy: false,
    declCompliance: false,
    declTransparency: false,

    certificationLevel: "basic" as CertificationLevel,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const request: CreatePartnershipRequest = {
        type: selectedType,
        ...formData,
      };

      const response = await fetch("/api/partnerships", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to create partnership proposal");
      }

      const data: CreatePartnershipResponse = await response.json();

      setSubmittedPartnership(data);
      setStep("submitted");

      toast.success("Partnership proposal submitted!", {
        description: "We will review your proposal and get back to you soon.",
      });
    } catch (error) {
      console.error("Error submitting partnership:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to submit partnership proposal",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep("proposal");
    setFormData({
      title: "",
      organization: "",
      contactPerson: "",
      email: "",
      phone: "",
      description: "",
      goals: "",
      resources: "",
      timeline: "",
      benefits: "",
      requirements: "",
      certificationLevel: "basic",
    });
    setSubmittedPartnership(null);
    signatureRef.current?.clearSignature();
  };

  if (step === "submitted") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <AppNavigation />

        <div className="container mx-auto py-8 px-4 max-w-3xl">
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardContent className="text-center py-12">
              <div className="flex justify-center mb-6">
                <CheckCircle className="h-16 w-16 text-green-500" />
              </div>

              <h1 className="text-3xl font-bold mb-4">
                Partnership Proposal Submitted!
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Thank you for your partnership proposal. We've received your
                submission and will review it carefully.
              </p>

              <div className="bg-muted/50 rounded-lg p-6 mb-8 text-left">
                <h3 className="font-semibold mb-4">Next Steps:</h3>
                <ul className="space-y-2">
                  {submittedPartnership?.nextSteps?.map(
                    (step: string, index: number) => (
                      <li
                        key={index}
                        className="flex items-start gap-2 text-sm"
                      >
                        <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        {step}
                      </li>
                    ),
                  )}
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={resetForm}>Submit Another Proposal</Button>
                <Button variant="outline" asChild>
                  <a href="/certifications">View Certification Framework</a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AppNavigation />

      <div className="container mx-auto py-8 px-4 max-w-5xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <Badge className="bg-primary/10 text-primary border-primary/30 text-sm font-bold px-3 py-1">
              EID
            </Badge>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              EID MANIFEST PACT · Business Partnership
            </h1>
            <Badge variant="outline" className="border-primary/30 text-xs">
              Resonanzfähig · Umsetzungsstark · eIDAS-bereit
            </Badge>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-6">
            Comprehensive partnership proposal system with eIDAS compliance,
            impact measurement, and transparent governance.
          </p>

          {/* Key Features */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-4">
              <Shield className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-sm font-semibold">eIDAS Ready</div>
              <div className="text-xs text-muted-foreground">
                Qualified signatures
              </div>
            </div>
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-4">
              <Globe className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-sm font-semibold">EU Compliant</div>
              <div className="text-xs text-muted-foreground">
                GDPR, AI Act ready
              </div>
            </div>
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-4">
              <Target className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-sm font-semibold">Impact Driven</div>
              <div className="text-xs text-muted-foreground">
                Measurable outcomes
              </div>
            </div>
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-4">
              <Zap className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="text-sm font-semibold">Open Standards</div>
              <div className="text-xs text-muted-foreground">
                Interoperable by design
              </div>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Präambel */}
          <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
            <CardContent className="py-6">
              <details className="cursor-pointer">
                <summary className="font-semibold text-lg mb-2 text-primary">
                  Präambel · Leitende Erklärung
                </summary>
                <p className="text-sm text-muted-foreground">
                  Dieser Verwirklichungspakt verbindet{" "}
                  <strong>Würde, Wahrheit und Wirkung</strong>. Technologie
                  dient dem Menschen, Ökonomie dem Gemeinwohl, und jedes Projekt
                  erzeugt
                  <strong>Resonanz</strong> – spürbar, messbar, teilbar – in
                  Gesellschaft und Natur. Erfolg ist der Nachhall, den wir
                  hinterlassen.
                </p>
              </details>
            </CardContent>
          </Card>

          {/* 1. Pact-Metadaten */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                1) Pact-Metadaten
              </CardTitle>
              <CardDescription>
                Grundlegende Informationen zu Ihrem Partnerschaftspakt
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pactTitle">* Titel des PACT</Label>
                  <Input
                    id="pactTitle"
                    placeholder="Resonant Sovereignty Pact — Local-First Cloud"
                    value={formData.pactTitle}
                    onChange={(e) =>
                      setFormData({ ...formData, pactTitle: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="referenceCode">Referenzcode</Label>
                  <Input
                    id="referenceCode"
                    placeholder="EX2025D1218310"
                    value={formData.referenceCode}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        referenceCode: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="version">Version</Label>
                  <Input
                    id="version"
                    value={formData.version}
                    onChange={(e) =>
                      setFormData({ ...formData, version: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="leadOrg">* Träger (Lead-Organisation)</Label>
                  <Input
                    id="leadOrg"
                    placeholder="Organisation / Verwaltung / Konsortium"
                    value={formData.leadOrg}
                    onChange={(e) =>
                      setFormData({ ...formData, leadOrg: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="domain">Domäne / Themenfeld</Label>
                  <Input
                    id="domain"
                    placeholder="Digitale Identität, Gesundheit, Mobilität, Bildung"
                    value={formData.domain}
                    onChange={(e) =>
                      setFormData({ ...formData, domain: e.target.value })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 2. Kontakt */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                2) Kontakt
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contactName">* Kontaktperson</Label>
                  <Input
                    id="contactName"
                    value={formData.contactName}
                    onChange={(e) =>
                      setFormData({ ...formData, contactName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">* E-Mail</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    placeholder="name@example.eu"
                    value={formData.contactEmail}
                    onChange={(e) =>
                      setFormData({ ...formData, contactEmail: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactPhone">Telefon</Label>
                  <Input
                    id="contactPhone"
                    type="tel"
                    placeholder="+49 ..."
                    value={formData.contactPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, contactPhone: e.target.value })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 3. Kurzfassung & Leitstern */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                3) Kurzfassung & Leitstern
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="summary">
                  * Kurzfassung (max. 1500 Zeichen)
                </Label>
                <Textarea
                  id="summary"
                  maxLength={1500}
                  placeholder="Was wird verwirklicht? Warum jetzt? Welcher gesellschaftliche Nachhall wird angestrebt?"
                  value={formData.summary}
                  onChange={(e) =>
                    setFormData({ ...formData, summary: e.target.value })
                  }
                  required
                />
                <small className="text-muted-foreground">
                  {formData.summary.length} / 1500
                </small>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="vision">Vision & Resonanz-Bild</Label>
                  <Textarea
                    id="vision"
                    placeholder="Nordstern, der Technik, Würde und Wirkung verbindet (poetisch-konkret)."
                    value={formData.vision}
                    onChange={(e) =>
                      setFormData({ ...formData, vision: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="publicBenefit">Öffentlicher Nutzen</Label>
                  <Textarea
                    id="publicBenefit"
                    placeholder="Mehrwert für Bürger:innen, Verwaltung, Wirtschaft und Umwelt."
                    value={formData.publicBenefit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        publicBenefit: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 4. Rechts-, Ethik- & Zugänglichkeits-Check */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                4) Rechts-, Ethik- & Zugänglichkeits-Check
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="gdprCompliant"
                    checked={formData.gdprCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        gdprCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="gdprCompliant" className="text-sm">
                    DSGVO-Konformität
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="aiActCompliant"
                    checked={formData.aiActCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        aiActCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="aiActCompliant" className="text-sm">
                    AI-Act-Konformität
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="eidasCompliant"
                    checked={formData.eidasCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        eidasCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="eidasCompliant" className="text-sm">
                    eIDAS-Konformität
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="accessibilityCompliant"
                    checked={formData.accessibilityCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        accessibilityCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="accessibilityCompliant" className="text-sm">
                    Barrierefreiheit (WCAG)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="securityCompliant"
                    checked={formData.securityCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        securityCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="securityCompliant" className="text-sm">
                    Informationssicherheit
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="openByDefault"
                    checked={formData.openByDefault}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        openByDefault: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="openByDefault" className="text-sm">
                    Open-by-Default
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 5. Daten & Verarbeitung */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                5) Daten & Verarbeitung
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dataCategories">Datenkategorien</Label>
                  <Textarea
                    id="dataCategories"
                    placeholder="personenbezogen / nicht-personenbezogen; Kategorien; besondere Kategorien; Quellen"
                    value={formData.dataCategories}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        dataCategories: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="processing">
                    Verarbeitung & Speicherorte
                  </Label>
                  <Textarea
                    id="processing"
                    placeholder="Verarbeitungstätigkeiten; Speicherorte innerhalb der EU; Aufbewahrungsfristen"
                    value={formData.processing}
                    onChange={(e) =>
                      setFormData({ ...formData, processing: e.target.value })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 6. Architektur, Interop & offene Standards */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                6) Architektur, Interop & offene Standards
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="oidcCompliant"
                    checked={formData.oidcCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        oidcCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="oidcCompliant" className="text-sm">
                    OIDC / OAuth2 / FIDO2
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="vcCompliant"
                    checked={formData.vcCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        vcCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="vcCompliant" className="text-sm">
                    Verifiable Credentials / DID
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="as4Compliant"
                    checked={formData.as4Compliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        as4Compliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="as4Compliant" className="text-sm">
                    AS4 / eDelivery
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="dcatCompliant"
                    checked={formData.dcatCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        dcatCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="dcatCompliant" className="text-sm">
                    DCAT-AP / Datenräume
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="hl7Compliant"
                    checked={formData.hl7Compliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        hl7Compliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="hl7Compliant" className="text-sm">
                    HL7/FHIR / OGC / ETSI
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="apiCompliant"
                    checked={formData.apiCompliant}
                    onCheckedChange={(checked) =>
                      setFormData({
                        ...formData,
                        apiCompliant: checked as boolean,
                      })
                    }
                  />
                  <Label htmlFor="apiCompliant" className="text-sm">
                    OpenAPI / AsyncAPI
                  </Label>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="interoperability">Interoperabilität</Label>
                  <Textarea
                    id="interoperability"
                    placeholder="Schnittstellen, Semantik, Governance-Profile, Exit-Strategien, Portabilität"
                    value={formData.interoperability}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        interoperability: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="security">Security-Architektur</Label>
                  <Textarea
                    id="security"
                    placeholder="Zero-Trust, IAM, Schlüsselverwaltung, Audit-Trails, Protokollierung"
                    value={formData.security}
                    onChange={(e) =>
                      setFormData({ ...formData, security: e.target.value })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 7. Wirkung, Resonanz & Nachhaltigkeit */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                7) Wirkung, Resonanz & Nachhaltigkeit
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="kpis">KPIs (Wirkung & Resonanz)</Label>
                  <Textarea
                    id="kpis"
                    placeholder="Zielgrößen für Zugang, Qualität, Sicherheit (Wirkung) und Vertrauen, Teilhabe, kulturelle Passung (Resonanz)"
                    value={formData.kpis}
                    onChange={(e) =>
                      setFormData({ ...formData, kpis: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sustainability">Nachhaltigkeit</Label>
                  <Textarea
                    id="sustainability"
                    placeholder="Energieverbrauch, CO₂-Fußabdruck, Lebenszyklus-Kosten, Green-Ops-Strategien"
                    value={formData.sustainability}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        sustainability: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 8. Budget & Zeitplan */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Euro className="h-5 w-5 text-primary" />
                8) Budget & Zeitplan
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="budget">Budget & Finanzierung</Label>
                  <Textarea
                    id="budget"
                    placeholder="Kostenrahmen, Förderkulissen, Co-Finanzierung, TCO/OpEx/CapEx"
                    value={formData.budget}
                    onChange={(e) =>
                      setFormData({ ...formData, budget: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="timeline">Zeitplan</Label>
                  <Textarea
                    id="timeline"
                    placeholder="Phasen, Gateways, Abhängigkeiten, Go/No-Go-Kriterien"
                    value={formData.timeline}
                    onChange={(e) =>
                      setFormData({ ...formData, timeline: e.target.value })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 9. Unterzeichnung (E-ID) */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                9) Unterzeichnung (E-ID)
              </CardTitle>
              <CardDescription>
                eIDAS-konforme elektronische Signatur für rechtsgültige
                Einreichung
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sigName">* Name</Label>
                  <Input
                    id="sigName"
                    value={formData.sigName}
                    onChange={(e) =>
                      setFormData({ ...formData, sigName: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sigRole">Rolle</Label>
                  <Input
                    id="sigRole"
                    placeholder="PACT-Koordination"
                    value={formData.sigRole}
                    onChange={(e) =>
                      setFormData({ ...formData, sigRole: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sigOrg">Organisation</Label>
                  <Input
                    id="sigOrg"
                    value={formData.sigOrg}
                    onChange={(e) =>
                      setFormData({ ...formData, sigOrg: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sigMethod">eID-Methode</Label>
                  <Select
                    value={formData.sigMethod}
                    onValueChange={(value) =>
                      setFormData({ ...formData, sigMethod: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="QES (qualifizierte elektronische Signatur)">
                        QES (qualifizierte elektronische Signatur)
                      </SelectItem>
                      <SelectItem value="AES (fortgeschrittene elektrische Signatur)">
                        AES (fortgeschrittene elektrische Signatur)
                      </SelectItem>
                      <SelectItem value="SES (einfache elektronische Signatur)">
                        SES (einfache elektronische Signatur)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <small className="text-muted-foreground">
                    Für rechtsverbindliche Einreichungen QES verwenden
                  </small>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sigIssuer">Zertifikats-Issuer</Label>
                  <Input
                    id="sigIssuer"
                    placeholder="Trust-Service-Provider"
                    value={formData.sigIssuer}
                    onChange={(e) =>
                      setFormData({ ...formData, sigIssuer: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sigSerial">Zertifikats-Seriennummer</Label>
                  <Input
                    id="sigSerial"
                    value={formData.sigSerial}
                    onChange={(e) =>
                      setFormData({ ...formData, sigSerial: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sigCountry">Mitgliedstaat</Label>
                  <Input
                    id="sigCountry"
                    placeholder="DE / FR / ES ..."
                    value={formData.sigCountry}
                    onChange={(e) =>
                      setFormData({ ...formData, sigCountry: e.target.value })
                    }
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="sigPlace">Ort</Label>
                  <Input
                    id="sigPlace"
                    placeholder="Stadt, Land"
                    value={formData.sigPlace}
                    onChange={(e) =>
                      setFormData({ ...formData, sigPlace: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sigDate">Datum</Label>
                  <Input
                    id="sigDate"
                    type="date"
                    value={formData.sigDate}
                    onChange={(e) =>
                      setFormData({ ...formData, sigDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Handschriftzug (optional)</Label>
                <div className="border-2 border-dashed border-primary/30 rounded-lg bg-primary/5 p-2">
                  <SignatureCanvas
                    ref={signatureRef}
                    width={400}
                    height={150}
                    className="w-full"
                  />
                  <div className="text-xs text-muted-foreground mt-2 text-center">
                    Signatur mit Maus/Touch zeichnen
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => signatureRef.current?.clearSignature()}
                  >
                    Löschen
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Erklärungen</Label>
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="declAccuracy"
                      checked={formData.declAccuracy}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          declAccuracy: checked as boolean,
                        })
                      }
                    />
                    <Label htmlFor="declAccuracy" className="text-sm">
                      Ich bestätige die Richtigkeit der Angaben.
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="declCompliance"
                      checked={formData.declCompliance}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          declCompliance: checked as boolean,
                        })
                      }
                    />
                    <Label htmlFor="declCompliance" className="text-sm">
                      Ich bestätige die Einhaltung der markierten
                      Rechts-/Ethik-Kriterien.
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="declTransparency"
                      checked={formData.declTransparency}
                      onCheckedChange={(checked) =>
                        setFormData({
                          ...formData,
                          declTransparency: checked as boolean,
                        })
                      }
                    />
                    <Label htmlFor="declTransparency" className="text-sm">
                      Ich akzeptiere Auditierbarkeit, Transparenz und
                      Remediation im Sinne des Verwirklichungspakts.
                    </Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Export & Submit */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardContent className="p-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-semibold mb-1">
                    EID Manifest Pact bereit zur Einreichung?
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Prüfen Sie Ihre Angaben und reichen Sie den Pakt zur
                    Begutachtung ein
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex items-center gap-2"
                    onClick={() => {
                      const jsonData = JSON.stringify(formData, null, 2);
                      const blob = new Blob([jsonData], {
                        type: "application/json",
                      });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a");
                      a.href = url;
                      a.download = "EID_Manifest_Pact_Partnership.json";
                      a.click();
                      URL.revokeObjectURL(url);
                    }}
                  >
                    <Download className="h-4 w-4" />
                    Export JSON
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => window.print()}
                    className="flex items-center gap-2"
                  >
                    <FileText className="h-4 w-4" />
                    Drucken / PDF
                  </Button>

                  <Button
                    type="submit"
                    disabled={
                      isSubmitting ||
                      !formData.declAccuracy ||
                      !formData.declCompliance ||
                      !formData.declTransparency
                    }
                    className="min-w-[200px]"
                    size="lg"
                  >
                    {isSubmitting ? (
                      <>
                        <Clock className="mr-2 h-4 w-4 animate-spin" />
                        Einreichen...
                      </>
                    ) : (
                      <>
                        <Shield className="mr-2 h-4 w-4" />
                        EID Pact einreichen
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>

              <div className="mt-4 text-xs text-muted-foreground text-center">
                Dieses Formular ist ein technisches Template. Für die
                rechtswirksame Signatur wird eine QES eines
                eIDAS-Vertrauensdiensteanbieters benötigt.
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}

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
  FileText,
  Shield,
  Users,
  Calendar,
  Lock,
  CheckCircle,
  Download,
  Save,
  Printer,
  AlertTriangle,
  Eye,
  Clock,
  Globe,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface NDAFormData {
  // Parties
  partyA: string;
  partyAEmail: string;
  partyB: string;
  partyBEmail: string;

  // Subject & Purpose
  subject: string;
  purpose: string;

  // Definition & Scope
  definition: string;
  marking: boolean;

  // Duration
  startDate: string;
  termYears: number;

  // Obligations
  pflicht1: boolean;
  pflicht2: boolean;
  pflicht3: boolean;
  pflicht4: boolean;

  // Exceptions
  ex1: boolean;
  ex2: boolean;
  ex3: boolean;
  ex4: boolean;

  // Legal
  applicableLaw: string;
  additionalClauses: string;
  gdprNotice: boolean;

  // Signatures
  sigAName: string;
  sigADate: string;
  sigAPlace: string;
  sigBName: string;
  sigBDate: string;
  sigBPlace: string;
  ndaConfirm: boolean;
}

const legalJurisdictions = [
  { value: "DE-BER", label: "Deutschland – Berlin" },
  { value: "DE-MUC", label: "Deutschland – München" },
  { value: "AT-WIE", label: "Österreich – Wien" },
  { value: "CH-ZRH", label: "Schweiz – Zürich" },
  { value: "EU-LUX", label: "EU-Recht – Luxemburg" },
];

export default function NDAForm() {
  const signatureRef = useRef<SignatureCanvasRef>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<NDAFormData>({
    partyA: "",
    partyAEmail: "",
    partyB: "",
    partyBEmail: "",
    subject: "",
    purpose: "",
    definition:
      "Alle nicht-öffentlichen Informationen in mündlicher, schriftlicher, elektronischer oder sonstiger Form, einschließlich, aber nicht abschließend: Geschäftsgeheimnisse, Strategien, Produkt-Roadmaps, Quellcodes, Daten, Prototypen, Kund*innen- und Lieferant*innen-Informationen, Forschungsergebnisse.",
    marking: false,
    startDate: new Date().toISOString().split("T")[0],
    termYears: 5,
    pflicht1: false,
    pflicht2: false,
    pflicht3: false,
    pflicht4: false,
    ex1: false,
    ex2: false,
    ex3: false,
    ex4: false,
    applicableLaw: "DE-BER",
    additionalClauses: "",
    gdprNotice: false,
    sigAName: "",
    sigADate: new Date().toISOString().split("T")[0],
    sigAPlace: "",
    sigBName: "",
    sigBDate: new Date().toISOString().split("T")[0],
    sigBPlace: "",
    ndaConfirm: false,
  });

  const updateFormData = (field: keyof NDAFormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate required fields
      const requiredFields = [
        "partyA",
        "partyAEmail",
        "partyB",
        "partyBEmail",
        "subject",
        "purpose",
        "sigAName",
        "sigBName",
        "sigAPlace",
        "sigBPlace",
      ];

      const missingFields = requiredFields.filter(
        (field) => !formData[field as keyof NDAFormData],
      );

      if (missingFields.length > 0) {
        toast.error(
          `Please fill in all required fields: ${missingFields.join(", ")}`,
        );
        return;
      }

      if (!formData.ndaConfirm) {
        toast.error("Please confirm the NDA conditions");
        return;
      }

      if (
        !(
          formData.pflicht1 &&
          formData.pflicht2 &&
          formData.pflicht3 &&
          formData.pflicht4
        )
      ) {
        toast.error("All obligations must be acknowledged");
        return;
      }

      // Here you would normally send to backend
      // For demo, we'll just show success
      toast.success("NDA submitted successfully", {
        description: "Both parties will receive confirmation emails",
      });
    } catch (error) {
      console.error("Error submitting NDA:", error);
      toast.error("Failed to submit NDA");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveDraft = () => {
    localStorage.setItem("nda-draft", JSON.stringify(formData));
    toast.success("Draft saved locally");
  };

  const handleLoadDraft = () => {
    const draft = localStorage.getItem("nda-draft");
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
        partyA: "",
        partyAEmail: "",
        partyB: "",
        partyBEmail: "",
        subject: "",
        purpose: "",
        definition:
          "Alle nicht-öffentlichen Informationen in mündlicher, schriftlicher, elektronischer oder sonstiger Form, einschließlich, aber nicht abschließend: Geschäftsgeheimnisse, Strategien, Produkt-Roadmaps, Quellcodes, Daten, Prototypen, Kund*innen- und Lieferant*innen-Informationen, Forschungsergebnisse.",
        marking: false,
        startDate: new Date().toISOString().split("T")[0],
        termYears: 5,
        pflicht1: false,
        pflicht2: false,
        pflicht3: false,
        pflicht4: false,
        ex1: false,
        ex2: false,
        ex3: false,
        ex4: false,
        applicableLaw: "DE-BER",
        additionalClauses: "",
        gdprNotice: false,
        sigAName: "",
        sigADate: new Date().toISOString().split("T")[0],
        sigAPlace: "",
        sigBName: "",
        sigBDate: new Date().toISOString().split("T")[0],
        sigBPlace: "",
        ndaConfirm: false,
      });
      signatureRef.current?.clearSignature();
      toast.success("Form reset");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
      <AppNavigation />

      <div className="container mx-auto py-8 px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-primary/10 border-2 border-primary/20">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Verschwiegenheitserklärung (NDA)
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Comprehensive confidentiality agreement form with eIDAS-compatible
            signature support
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Manifest/Purpose Section */}
          <Card className="certificate-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                NDA Manifest
              </CardTitle>
              <CardDescription>
                Diese Verschwiegenheitserklärung dient dem Schutz vertraulicher
                Informationen, die im Rahmen der Zusammenarbeit offengelegt
                werden. Sie definiert Zweck, Umfang, Pflichten, Ausnahmen und
                Laufzeit der Geheimhaltung.
              </CardDescription>
            </CardHeader>
          </Card>

          {/* Parties Section */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Parteien
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="partyA" className="required">
                    Partei A (Name/Organisation)
                  </Label>
                  <Input
                    id="partyA"
                    value={formData.partyA}
                    onChange={(e) => updateFormData("partyA", e.target.value)}
                    placeholder="z. B. Muster GmbH"
                    required
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="partyB" className="required">
                    Partei B (Name/Organisation)
                  </Label>
                  <Input
                    id="partyB"
                    value={formData.partyB}
                    onChange={(e) => updateFormData("partyB", e.target.value)}
                    placeholder="z. B. Visionäre*r / Firma"
                    required
                  />
                </div>
              </div>
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="partyAEmail" className="required">
                    E-Mail Partei A
                  </Label>
                  <Input
                    id="partyAEmail"
                    type="email"
                    value={formData.partyAEmail}
                    onChange={(e) =>
                      updateFormData("partyAEmail", e.target.value)
                    }
                    placeholder="a@example.com"
                    required
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="partyBEmail" className="required">
                    E-Mail Partei B
                  </Label>
                  <Input
                    id="partyBEmail"
                    type="email"
                    value={formData.partyBEmail}
                    onChange={(e) =>
                      updateFormData("partyBEmail", e.target.value)
                    }
                    placeholder="b@example.com"
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Subject & Purpose */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-primary" />
                Gegenstand & Zweck
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-field">
                <Label htmlFor="subject" className="required">
                  Betreff / Projekt
                </Label>
                <Input
                  id="subject"
                  value={formData.subject}
                  onChange={(e) => updateFormData("subject", e.target.value)}
                  placeholder="z. B. Kooperation zu …"
                  required
                />
              </div>
              <div className="form-field">
                <Label htmlFor="purpose" className="required">
                  Zweck der Offenlegung
                </Label>
                <Textarea
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) => updateFormData("purpose", e.target.value)}
                  placeholder="Wozu werden Informationen geteilt?"
                  rows={3}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Definition & Scope */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="h-5 w-5 text-primary" />
                Definition & Umfang vertraulicher Informationen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-field">
                <Label htmlFor="definition" className="required">
                  Definition (ergänzbar)
                </Label>
                <Textarea
                  id="definition"
                  value={formData.definition}
                  onChange={(e) => updateFormData("definition", e.target.value)}
                  rows={4}
                  required
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="marking"
                  checked={formData.marking}
                  onCheckedChange={(checked) =>
                    updateFormData("marking", checked)
                  }
                />
                <Label htmlFor="marking">
                  Kennzeichnung: Informationen gelten als vertraulich, auch wenn
                  sie nicht ausdrücklich markiert sind.
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Duration */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-primary" />
                Laufzeit & Geltung
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="startDate" className="required">
                    Beginn
                  </Label>
                  <Input
                    id="startDate"
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      updateFormData("startDate", e.target.value)
                    }
                    required
                  />
                </div>
                <div className="form-field">
                  <Label htmlFor="termYears" className="required">
                    Laufzeit der Geheimhaltung (Jahre)
                  </Label>
                  <Input
                    id="termYears"
                    type="number"
                    min="1"
                    max="10"
                    value={formData.termYears}
                    onChange={(e) =>
                      updateFormData("termYears", parseInt(e.target.value))
                    }
                    required
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Obligations */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5 text-primary" />
                Pflichten der empfangenden Partei
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="pflicht1"
                    checked={formData.pflicht1}
                    onCheckedChange={(checked) =>
                      updateFormData("pflicht1", checked)
                    }
                    required
                  />
                  <Label htmlFor="pflicht1" className="required">
                    Verwendung ausschließlich zum angegebenen Zweck
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="pflicht2"
                    checked={formData.pflicht2}
                    onCheckedChange={(checked) =>
                      updateFormData("pflicht2", checked)
                    }
                    required
                  />
                  <Label htmlFor="pflicht2" className="required">
                    Weitergabe nur an Mitarbeitende/Beauftragte mit Need-to-Know
                    und gleichwertiger Verpflichtung
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="pflicht3"
                    checked={formData.pflicht3}
                    onCheckedChange={(checked) =>
                      updateFormData("pflicht3", checked)
                    }
                    required
                  />
                  <Label htmlFor="pflicht3" className="required">
                    Schutz durch angemessene technische und organisatorische
                    Maßnahmen
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="pflicht4"
                    checked={formData.pflicht4}
                    onCheckedChange={(checked) =>
                      updateFormData("pflicht4", checked)
                    }
                    required
                  />
                  <Label htmlFor="pflicht4" className="required">
                    Unverzügliche Mitteilung bei Verlust/Offenlegung/Verdacht
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Exceptions */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-primary" />
                Ausnahmen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ex1"
                    checked={formData.ex1}
                    onCheckedChange={(checked) =>
                      updateFormData("ex1", checked)
                    }
                  />
                  <Label htmlFor="ex1">Öffentlich bekannt ohne Verstoß</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ex2"
                    checked={formData.ex2}
                    onCheckedChange={(checked) =>
                      updateFormData("ex2", checked)
                    }
                  />
                  <Label htmlFor="ex2">
                    Vor Offenlegung bereits rechtmäßig bekannt
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ex3"
                    checked={formData.ex3}
                    onCheckedChange={(checked) =>
                      updateFormData("ex3", checked)
                    }
                  />
                  <Label htmlFor="ex3">
                    Unabhängig entwickelt ohne Nutzung der Informationen
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="ex4"
                    checked={formData.ex4}
                    onCheckedChange={(checked) =>
                      updateFormData("ex4", checked)
                    }
                  />
                  <Label htmlFor="ex4">
                    Offenlegung gesetzlich/behördlich erforderlich (mit
                    vorheriger Benachrichtigung, soweit zulässig)
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Legal & Data */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-primary" />
                Daten & Rechtliches
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="form-grid">
                <div className="form-field">
                  <Label htmlFor="applicableLaw" className="required">
                    Anwendbares Recht / Gerichtsstand
                  </Label>
                  <Select
                    value={formData.applicableLaw}
                    onValueChange={(value) =>
                      updateFormData("applicableLaw", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {legalJurisdictions.map((jurisdiction) => (
                        <SelectItem
                          key={jurisdiction.value}
                          value={jurisdiction.value}
                        >
                          {jurisdiction.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="form-field">
                  <Label htmlFor="additionalClauses">
                    Zusatzklauseln (optional)
                  </Label>
                  <Input
                    id="additionalClauses"
                    value={formData.additionalClauses}
                    onChange={(e) =>
                      updateFormData("additionalClauses", e.target.value)
                    }
                    placeholder="z. B. Rückgabe/Deletion-Frist: 14 Tage"
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="gdprNotice"
                  checked={formData.gdprNotice}
                  onCheckedChange={(checked) =>
                    updateFormData("gdprNotice", checked)
                  }
                />
                <Label htmlFor="gdprNotice">
                  DSGVO-Hinweis gelesen (sofern personenbezogene Daten betroffen
                  sind)
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Signatures */}
          <Card className="form-section">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-primary" />
                Signaturen
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-semibold">Partei A - Signatur</h4>
                <div className="form-grid-3">
                  <div className="form-field">
                    <Label htmlFor="sigAName" className="required">
                      Name
                    </Label>
                    <Input
                      id="sigAName"
                      value={formData.sigAName}
                      onChange={(e) =>
                        updateFormData("sigAName", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <Label htmlFor="sigADate" className="required">
                      Datum
                    </Label>
                    <Input
                      id="sigADate"
                      type="date"
                      value={formData.sigADate}
                      onChange={(e) =>
                        updateFormData("sigADate", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <Label htmlFor="sigAPlace" className="required">
                      Ort
                    </Label>
                    <Input
                      id="sigAPlace"
                      value={formData.sigAPlace}
                      onChange={(e) =>
                        updateFormData("sigAPlace", e.target.value)
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-semibold">Partei B - Signatur</h4>
                <div className="form-grid-3">
                  <div className="form-field">
                    <Label htmlFor="sigBName" className="required">
                      Name
                    </Label>
                    <Input
                      id="sigBName"
                      value={formData.sigBName}
                      onChange={(e) =>
                        updateFormData("sigBName", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <Label htmlFor="sigBDate" className="required">
                      Datum
                    </Label>
                    <Input
                      id="sigBDate"
                      type="date"
                      value={formData.sigBDate}
                      onChange={(e) =>
                        updateFormData("sigBDate", e.target.value)
                      }
                      required
                    />
                  </div>
                  <div className="form-field">
                    <Label htmlFor="sigBPlace" className="required">
                      Ort
                    </Label>
                    <Input
                      id="sigBPlace"
                      value={formData.sigBPlace}
                      onChange={(e) =>
                        updateFormData("sigBPlace", e.target.value)
                      }
                      required
                    />
                  </div>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <Label>Handschriftliche Signatur (optional)</Label>
                <SignatureCanvas
                  ref={signatureRef}
                  width={600}
                  height={200}
                  className="w-full"
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="ndaConfirm"
                  checked={formData.ndaConfirm}
                  onCheckedChange={(checked) =>
                    updateFormData("ndaConfirm", checked)
                  }
                  required
                />
                <Label htmlFor="ndaConfirm" className="required">
                  Ich/Wir bestätigen die Bedingungen dieser
                  Verschwiegenheitserklärung.
                </Label>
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
                    variant="destructive"
                    onClick={handleReset}
                    className="flex items-center gap-2"
                  >
                    Reset Form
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
                        Submit NDA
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
          © Verschwiegenheitserklärung · This form saves drafts locally on your
          device only.
        </div>
      </div>
    </div>
  );
}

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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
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
} from "lucide-react";

interface ManifestPact {
  // Vision Identity
  visionName: string;
  visionaries: string;
  essence: string;

  // Purpose & Impact
  why: string;
  realization: string;
  impact: string;

  // Outcome & Metrics
  primaryTargetGroup: string;
  outcomeStatement: string;
  metrics: string;

  // Resonance Plan
  stakeholders: string;
  resonanceSpaces: string[];
  feedbackPath: string;

  // Milestones & Resources
  milestone1: string;
  milestone2: string;
  milestone3: string;
  resources: string;

  // Ethics & Risk
  ethicsCheck: boolean;
  exclusionCheck: boolean;
  distributionCheck: boolean;
  riskRegister: string;

  // Sustainability
  sustainability: string;
  regenerativePractices: string;

  // Contact & Signature
  organization: string;
  email: string;
  place: string;
  date: string;

  // eID Signature
  sigMethod: string;
  sigIssuer: string;
  sigSerial: string;
  sigCountry: string;

  // Declarations
  confirmed: boolean;
  integrityConfirmed: boolean;
  transparencyConfirmed: boolean;
}

export default function Manifest() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<"form" | "submitted">("form");
  const [characterCount, setCharacterCount] = useState(0);
  const [submittedManifest, setSubmittedManifest] = useState<any>(null);

  const signatureRef = useRef<SignatureCanvasRef>(null);
  const [formData, setFormData] = useState<ManifestPact>({
    visionName: "",
    visionaries: "",
    essence: "",
    why: "",
    realization: "",
    impact: "",
    primaryTargetGroup: "",
    outcomeStatement: "",
    metrics: "",
    stakeholders: "",
    resonanceSpaces: [],
    feedbackPath: "",
    milestone1: "",
    milestone2: "",
    milestone3: "",
    resources: "",
    ethicsCheck: false,
    exclusionCheck: false,
    distributionCheck: false,
    riskRegister: "",
    sustainability: "",
    regenerativePractices: "",
    organization: "",
    email: "",
    place: "",
    date: new Date().toISOString().split("T")[0],
    sigMethod: "QES (qualifizierte elektronische Signatur)",
    sigIssuer: "",
    sigSerial: "",
    sigCountry: "DE",
    confirmed: false,
    integrityConfirmed: false,
    transparencyConfirmed: false,
  });

  const updateEssence = (value: string) => {
    if (value.length <= 260) {
      setFormData({ ...formData, essence: value });
      setCharacterCount(value.length);
    }
  };

  const handleResonanceSpaceChange = (space: string, checked: boolean) => {
    if (checked) {
      setFormData({
        ...formData,
        resonanceSpaces: [...formData.resonanceSpaces, space],
      });
    } else {
      setFormData({
        ...formData,
        resonanceSpaces: formData.resonanceSpaces.filter((s) => s !== space),
      });
    }
  };

  const exportJSON = () => {
    const data = {
      meta: {
        generated_at: new Date().toISOString(),
        template: "EID_MANIFEST_PACT_v2",
        type: "Verwirklichungspakt",
      },
      manifest: formData,
      signature: {
        drawn_signature_png: signatureRef.current?.getSignatureData() || null,
      },
    };

    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "EID_Manifest_Pact_Verwirklichung.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.confirmed) {
      toast.error(
        "Please confirm that your vision aligns with the Verwirklichungspakt values",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/manifest-pacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to submit manifest");
      }

      const data = await response.json();

      setSubmittedManifest(data);
      setStep("submitted");

      toast.success("EID Pact Manifest submitted!", {
        description:
          "Your vision has been recorded and is now part of the collective.",
      });
    } catch (error) {
      console.error("Error submitting manifest:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to submit manifest",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setStep("form");
    setFormData({
      visionName: "",
      visionaries: "",
      essence: "",
      why: "",
      realization: "",
      impact: "",
      organization: "",
      email: "",
      place: "",
      date: new Date().toISOString().split("T")[0],
      confirmed: false,
    });
    setCharacterCount(0);
    setSubmittedManifest(null);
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
                EID Pact Manifest Submitted!
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Your vision "{formData.visionName}" has been officially recorded
                and is now part of the Verwirklichungspakt collective.
              </p>

              <div className="bg-muted/50 rounded-lg p-6 mb-8 text-left">
                <h3 className="font-semibold mb-4">What's Next:</h3>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    Your manifest is now visible to potential collaborators
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    Consider applying for partnership opportunities
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    Explore certification programs to validate your vision
                  </li>
                  <li className="flex items-start gap-2 text-sm">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                    Join the resonance network for continued collaboration
                  </li>
                </ul>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button onClick={resetForm}>Submit Another Vision</Button>
                <Button variant="outline" asChild>
                  <a href="/partnerships">Explore Partnerships</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/certifications">View Certifications</a>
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

      <div className="container mx-auto py-8 px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-primary/10 border-2 border-primary/20">
              <FileText className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              EID Pact Manifest
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Der Verwirklichungspakt – Transform your vision into reality through
            the power of commitment and community
          </p>
        </div>

        {/* Manifest Quote */}
        <Card className="mb-8 bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="py-8">
            <blockquote className="text-center">
              <p className="text-lg italic mb-4">
                "Dieser Pakt ist keine Verpflichtung zur Verwaltung von
                Ressourcen, sondern ein Bündnis zur Entfaltung von Potenzialen.
                Wahrer Fortschritt liegt in <strong>Resonanz</strong> – in der
                Fähigkeit, Herzen und Köpfe zu erreichen, zu inspirieren und
                eine Welle der Begeisterung auszul��sen."
              </p>
              <footer className="text-sm text-muted-foreground">
                — EID Pact Manifest
              </footer>
            </blockquote>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Vision Identity */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5 text-primary" />
                Vision Identity
              </CardTitle>
              <CardDescription>
                The core identity of your transformative vision
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="visionName">Name of the Vision *</Label>
                  <Input
                    id="visionName"
                    placeholder="Revolutionary Digital Democracy Initiative"
                    value={formData.visionName}
                    onChange={(e) =>
                      setFormData({ ...formData, visionName: e.target.value })
                    }
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Born from passion, driven by a higher purpose
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="visionaries">
                    Visionary(ies) / Founding Members *
                  </Label>
                  <Input
                    id="visionaries"
                    placeholder="Jane Doe, John Smith"
                    value={formData.visionaries}
                    onChange={(e) =>
                      setFormData({ ...formData, visionaries: e.target.value })
                    }
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Who gives this dream a voice?
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Vision Essence */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                The Essence of the Vision
              </CardTitle>
              <CardDescription>
                A powerful statement that captures the spark that ignites
                everything
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="essence">A Powerful Sentence *</Label>
                <Textarea
                  id="essence"
                  placeholder="What is the spark that ignites everything?"
                  value={formData.essence}
                  onChange={(e) => updateEssence(e.target.value)}
                  rows={3}
                  required
                />
                <div className="flex justify-between items-center">
                  <p className="text-xs text-muted-foreground">
                    Express the core of your vision in a compelling way
                  </p>
                  <span
                    className={`text-xs ${characterCount > 240 ? "text-destructive" : "text-muted-foreground"}`}
                  >
                    {characterCount}/260 characters
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* The Why */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-primary" />
                The Why – Our Shared Resonance
              </CardTitle>
              <CardDescription>
                The deeper human purpose that drives this vision
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="why">Why is this vision necessary? *</Label>
                <Textarea
                  id="why"
                  placeholder="What problem does it solve on a deep, human level? What contribution does it make to our collective future?"
                  value={formData.why}
                  onChange={(e) =>
                    setFormData({ ...formData, why: e.target.value })
                  }
                  rows={4}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* The Realization */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5 text-primary" />
                The Realization – Our Commitment to Action
              </CardTitle>
              <CardDescription>
                Concrete steps that transform theory into practice
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="realization">First Bold Action Steps *</Label>
                <Textarea
                  id="realization"
                  placeholder="What concrete steps will lead from theory to practice?"
                  value={formData.realization}
                  onChange={(e) =>
                    setFormData({ ...formData, realization: e.target.value })
                  }
                  rows={4}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* The Impact */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                The Impact – What We Bring to Life
              </CardTitle>
              <CardDescription>
                The lasting change this vision will create in the world
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="impact">Expected Influence / Legacy *</Label>
                <Textarea
                  id="impact"
                  placeholder="How does this vision change the world, people's lives, or the way we think?"
                  value={formData.impact}
                  onChange={(e) =>
                    setFormData({ ...formData, impact: e.target.value })
                  }
                  rows={4}
                  required
                />
              </div>
            </CardContent>
          </Card>

          {/* Commitment & Signature */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Commitment & Confirmation
              </CardTitle>
              <CardDescription>
                Your pledge to pursue this vision with dedication
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-muted/50 p-4 rounded-lg">
                <p className="text-sm text-muted-foreground">
                  With this submission, we commit to pursuing this vision with
                  heart and soul, accepting failure as part of the journey and
                  using success as fuel for further growth.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="organization">Organization (Optional)</Label>
                  <Input
                    id="organization"
                    placeholder="Your Organization"
                    value={formData.organization}
                    onChange={(e) =>
                      setFormData({ ...formData, organization: e.target.value })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email Address *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="place">Place *</Label>
                  <Input
                    id="place"
                    placeholder="City, Country"
                    value={formData.place}
                    onChange={(e) =>
                      setFormData({ ...formData, place: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="confirmed"
                  checked={formData.confirmed}
                  onCheckedChange={(checked) =>
                    setFormData({ ...formData, confirmed: checked as boolean })
                  }
                  required
                />
                <Label
                  htmlFor="confirmed"
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  I confirm that my vision aligns with the values of the
                  Verwirklichungspakt *
                </Label>
              </div>
            </CardContent>
          </Card>

          {/* Submit Button */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardContent className="flex items-center justify-between p-6">
              <div>
                <h3 className="font-semibold">
                  Ready to Make Your Commitment?
                </h3>
                <p className="text-sm text-muted-foreground">
                  Submit your EID Pact Manifest and join the collective
                </p>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting || !formData.confirmed}
                className="min-w-[200px]"
                size="lg"
              >
                {isSubmitting ? (
                  <>
                    <Clock className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <FileText className="mr-2 h-4 w-4" />
                    Submit Manifest
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AppNavigation } from "@/components/AppNavigation";
import {
  Award,
  CheckCircle,
  Clock,
  Euro,
  Users,
  TrendingUp,
  Shield,
  Star,
  ArrowRight,
  BookOpen,
  Target,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface CertificationFramework {
  id: string;
  name: string;
  level: "basic" | "advanced" | "premium" | "enterprise";
  description: string;
  requirements: string[];
  benefits: string[];
  duration: string;
  cost: string;
  prerequisites: string[];
}

const levelConfig = {
  basic: {
    color: "from-green-400 to-green-600",
    bgColor: "bg-green-500/10",
    borderColor: "border-green-500/30",
    icon: <BookOpen className="h-6 w-6" />,
    badge: "Starter",
  },
  advanced: {
    color: "from-blue-400 to-blue-600",
    bgColor: "bg-blue-500/10",
    borderColor: "border-blue-500/30",
    icon: <Target className="h-6 w-6" />,
    badge: "Professional",
  },
  premium: {
    color: "from-purple-400 to-purple-600",
    bgColor: "bg-purple-500/10",
    borderColor: "border-purple-500/30",
    icon: <Award className="h-6 w-6" />,
    badge: "Expert",
  },
  enterprise: {
    color: "from-gold-400 to-gold-600",
    bgColor: "bg-yellow-500/10",
    borderColor: "border-yellow-500/30",
    icon: <Star className="h-6 w-6" />,
    badge: "Leader",
  },
};

export default function Certifications() {
  const [frameworks, setFrameworks] = useState<CertificationFramework[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLevel, setSelectedLevel] = useState<string>("all");

  useEffect(() => {
    fetchCertifications();
  }, []);

  const fetchCertifications = async () => {
    try {
      const response = await fetch("/api/certifications");
      const data = await response.json();
      setFrameworks(data.frameworks || []);
    } catch (error) {
      console.error("Error fetching certifications:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredFrameworks =
    selectedLevel === "all"
      ? frameworks
      : frameworks.filter((f) => f.level === selectedLevel);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AppNavigation />

      <div className="container mx-auto py-8 px-4 max-w-7xl">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-3 mb-6">
            <div className="p-4 rounded-full bg-primary/10 border-2 border-primary/20">
              <Shield className="h-10 w-10 text-primary" />
            </div>
          </div>
          <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-6">
            Resonance Certification Framework
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Join a global network of organizations committed to meaningful
            impact, transparent governance, and sustainable growth through our
            comprehensive certification program.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-4xl mx-auto">
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-6">
              <div className="text-3xl font-bold text-primary mb-2">500+</div>
              <div className="text-sm text-muted-foreground">
                Certified Organizations
              </div>
            </div>
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-6">
              <div className="text-3xl font-bold text-primary mb-2">12</div>
              <div className="text-sm text-muted-foreground">Countries</div>
            </div>
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-6">
              <div className="text-3xl font-bold text-primary mb-2">98%</div>
              <div className="text-sm text-muted-foreground">
                Satisfaction Rate
              </div>
            </div>
            <div className="bg-card/50 backdrop-blur border border-primary/20 rounded-lg p-6">
              <div className="text-3xl font-bold text-primary mb-2">4.8</div>
              <div className="text-sm text-muted-foreground">
                Average Impact Score
              </div>
            </div>
          </div>
        </div>

        {/* Framework Overview */}
        <Card className="mb-12 bg-card/50 backdrop-blur border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl">
              <Zap className="h-6 w-6 text-primary" />
              Why Choose Resonance Certification?
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="p-3 rounded-full bg-primary/10 border border-primary/20 w-fit mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Proven Impact</h3>
                <p className="text-sm text-muted-foreground">
                  Demonstrate measurable positive impact through our
                  evidence-based framework
                </p>
              </div>
              <div className="text-center">
                <div className="p-3 rounded-full bg-primary/10 border border-primary/20 w-fit mx-auto mb-4">
                  <Users className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Global Network</h3>
                <p className="text-sm text-muted-foreground">
                  Connect with like-minded organizations and access exclusive
                  partnership opportunities
                </p>
              </div>
              <div className="text-center">
                <div className="p-3 rounded-full bg-primary/10 border border-primary/20 w-fit mx-auto mb-4">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">Trust & Credibility</h3>
                <p className="text-sm text-muted-foreground">
                  Build stakeholder confidence with internationally recognized
                  certification
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Level Filter */}
        <div className="flex justify-center mb-8">
          <div className="flex gap-2 p-1 bg-muted rounded-lg">
            {["all", "basic", "advanced", "premium"].map((level) => (
              <Button
                key={level}
                variant={selectedLevel === level ? "default" : "ghost"}
                size="sm"
                onClick={() => setSelectedLevel(level)}
                className="capitalize"
              >
                {level === "all" ? "All Levels" : level}
              </Button>
            ))}
          </div>
        </div>

        {/* Certification Levels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8 mb-12">
          {isLoading ? (
            <div className="col-span-full flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
            </div>
          ) : (
            filteredFrameworks.map((framework) => {
              const config = levelConfig[framework.level];
              return (
                <Card
                  key={framework.id}
                  className={cn(
                    "bg-card/70 backdrop-blur-lg transition-all duration-300 hover:scale-105 hover:shadow-2xl border-2",
                    config.borderColor,
                  )}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between mb-4">
                      <div className={cn("p-3 rounded-xl", config.bgColor)}>
                        {config.icon}
                      </div>
                      <Badge
                        variant="outline"
                        className={cn("text-xs font-bold", config.borderColor)}
                      >
                        {config.badge}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl font-bold">
                      {framework.name}
                    </CardTitle>
                    <CardDescription className="text-sm leading-relaxed">
                      {framework.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* Pricing */}
                    <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                      <Euro className="h-5 w-5 text-primary" />
                      <span className="font-bold text-lg">
                        {framework.cost}
                      </span>
                      <span className="text-muted-foreground">•</span>
                      <Clock className="h-5 w-5 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground font-medium">
                        {framework.duration}
                      </span>
                    </div>

                    <Separator />

                    {/* Requirements */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2 text-lg">
                        <CheckCircle className="h-5 w-5 text-primary" />
                        Requirements
                      </h4>
                      <ul className="space-y-2">
                        {framework.requirements
                          .slice(0, 3)
                          .map((req, index) => (
                            <li
                              key={index}
                              className="text-sm text-muted-foreground flex items-start gap-3"
                            >
                              <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                              {req}
                            </li>
                          ))}
                        {framework.requirements.length > 3 && (
                          <li className="text-sm text-muted-foreground font-medium">
                            +{framework.requirements.length - 3} more
                            requirements
                          </li>
                        )}
                      </ul>
                    </div>

                    {/* Benefits */}
                    <div>
                      <h4 className="font-semibold mb-3 flex items-center gap-2 text-lg">
                        <Star className="h-5 w-5 text-primary" />
                        Key Benefits
                      </h4>
                      <ul className="space-y-2">
                        {framework.benefits
                          .slice(0, 3)
                          .map((benefit, index) => (
                            <li
                              key={index}
                              className="text-sm text-muted-foreground flex items-start gap-3"
                            >
                              <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />
                              {benefit}
                            </li>
                          ))}
                      </ul>
                    </div>

                    <Button className="w-full group text-lg py-3" asChild>
                      <a href="/partnerships">
                        Start Application
                        <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>

        {/* CTA Section */}
        <Card className="bg-gradient-to-r from-primary/10 to-primary/5 border-primary/20">
          <CardContent className="text-center py-12">
            <h2 className="text-3xl font-bold mb-4">
              Ready to Begin Your Certification Journey?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Join hundreds of organizations already making a meaningful impact
              through our certification framework.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <a href="/partnerships">
                  Apply for Certification
                  <ArrowRight className="ml-2 h-5 w-5" />
                </a>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href="/manifest">
                  Start with EID Pact Manifest
                  <BookOpen className="ml-2 h-5 w-5" />
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

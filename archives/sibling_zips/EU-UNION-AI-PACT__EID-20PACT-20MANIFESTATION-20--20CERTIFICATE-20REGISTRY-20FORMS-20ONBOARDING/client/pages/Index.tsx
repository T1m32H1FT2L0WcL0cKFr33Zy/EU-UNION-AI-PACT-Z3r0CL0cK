import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AppNavigation } from "@/components/AppNavigation";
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Page,
  BacklinkConnection,
  AddPageRequest,
  AddPageResponse,
  GetPagesResponse,
  GenerateBacklinksResponse,
} from "@shared/api";
import {
  Link2,
  Zap,
  Globe,
  Plus,
  Trash2,
  Network,
  Sparkles,
  Eye,
  ExternalLink,
  Award,
  Handshake,
  FileText,
  ArrowRight,
} from "lucide-react";
import { cn } from "@/lib/utils";

export default function Index() {
  const [pages, setPages] = useState<Page[]>([]);
  const [connections, setConnections] = useState<BacklinkConnection[]>([]);
  const [totalResonance, setTotalResonance] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    url: "",
    title: "",
    description: "",
    keywords: "",
  });

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    try {
      const response = await fetch("/api/pages");
      const data: GetPagesResponse = await response.json();
      setPages(data.pages);
      setConnections(data.connections);
      setTotalResonance(data.totalResonance);
    } catch (error) {
      console.error("Error fetching pages:", error);
      toast.error("Failed to load pages");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const keywords = formData.keywords
        .split(",")
        .map((k) => k.trim())
        .filter((k) => k.length > 0);

      if (keywords.length === 0) {
        toast.error("Please enter at least one keyword");
        return;
      }

      const request: AddPageRequest = {
        url: formData.url,
        title: formData.title,
        description: formData.description || undefined,
        keywords,
      };

      const response = await fetch("/api/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || "Failed to add page");
      }

      const data: AddPageResponse = await response.json();

      toast.success(data.message, {
        description: `Resonance connections: ${data.newConnections.length / 2}`,
      });

      setFormData({ url: "", title: "", description: "", keywords: "" });
      fetchPages();
    } catch (error) {
      console.error("Error adding page:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to add page",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const generateBacklinks = async () => {
    setIsLoading(true);
    try {
      const response = await fetch("/api/backlinks/generate", {
        method: "POST",
      });

      const data: GenerateBacklinksResponse = await response.json();

      toast.success(data.message, {
        description: `Resonance boost: +${data.resonanceBoost}`,
      });

      fetchPages();
    } catch (error) {
      console.error("Error generating backlinks:", error);
      toast.error("Failed to generate backlinks");
    } finally {
      setIsLoading(false);
    }
  };

  const deletePage = async (id: string) => {
    try {
      const response = await fetch(`/api/pages/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete page");
      }

      toast.success("Page removed from resonance field");
      fetchPages();
    } catch (error) {
      console.error("Error deleting page:", error);
      toast.error("Failed to delete page");
    }
  };

  const getPageConnections = (pageId: string) => {
    return connections.filter((conn) => conn.fromPageId === pageId);
  };

  const getConnectedPage = (pageId: string) => {
    return pages.find((p) => p.id === pageId);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <AppNavigation />
      <div className="container mx-auto py-8 px-4 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-primary/10 border-2 border-primary/20">
              <Network className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              ResonanceLink
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Create automatic backlink networks with OhmMega resonance
            technology. Register pages and watch them connect through
            intelligent keyword resonance.
          </p>

          {/* Resonance Stats */}
          <div className="flex items-center justify-center gap-8 mt-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">
                {pages.length}
              </div>
              <div className="text-sm text-muted-foreground">Pages</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">
                {connections.length}
              </div>
              <div className="text-sm text-muted-foreground">Connections</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">
                {totalResonance}
              </div>
              <div className="text-sm text-muted-foreground">
                Total Resonance
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Add Page Form */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-primary" />
                Register New Page
              </CardTitle>
              <CardDescription>
                Add a page to the resonance network and automatically generate
                connections
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="url">Page URL</Label>
                  <Input
                    id="url"
                    type="url"
                    placeholder="https://example.com"
                    value={formData.url}
                    onChange={(e) =>
                      setFormData({ ...formData, url: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="title">Page Title</Label>
                  <Input
                    id="title"
                    placeholder="My Awesome Page"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="Brief description of the page..."
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="keywords">Keywords (comma separated)</Label>
                  <Input
                    id="keywords"
                    placeholder="technology, web development, programming"
                    value={formData.keywords}
                    onChange={(e) =>
                      setFormData({ ...formData, keywords: e.target.value })
                    }
                    required
                  />
                  <p className="text-xs text-muted-foreground">
                    Keywords determine resonance connections with other pages
                  </p>
                </div>

                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <>
                      <Sparkles className="mr-2 h-4 w-4 animate-spin" />
                      Creating Resonance...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Add to Network
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Control Panel */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Resonance Control
              </CardTitle>
              <CardDescription>
                Enhance and regenerate the resonance field
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button
                onClick={generateBacklinks}
                disabled={isLoading || pages.length < 2}
                className="w-full"
                variant="outline"
              >
                <Sparkles className="mr-2 h-4 w-4" />
                Regenerate OhmMega Resonance
              </Button>

              <Separator />

              <div className="text-center space-y-2">
                <div className="text-sm text-muted-foreground">
                  Network Status
                </div>
                <div
                  className={cn(
                    "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium",
                    totalResonance > 0
                      ? "bg-primary/10 text-primary border border-primary/20"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <div
                    className={cn(
                      "w-2 h-2 rounded-full",
                      totalResonance > 0
                        ? "bg-primary animate-pulse"
                        : "bg-muted-foreground",
                    )}
                  />
                  {totalResonance > 0
                    ? "Resonance Active"
                    : "Resonance Dormant"}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Registered Pages */}
        {pages.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Globe className="h-6 w-6 text-primary" />
              Registered Pages
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {pages.map((page) => {
                const pageConnections = getPageConnections(page.id);
                return (
                  <Card
                    key={page.id}
                    className="bg-card/50 backdrop-blur border-primary/20 hover:border-primary/40 transition-colors"
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate flex items-center gap-2">
                            <Link2 className="h-4 w-4 text-primary flex-shrink-0" />
                            {page.title}
                          </CardTitle>
                          <CardDescription className="flex items-center gap-2 mt-1">
                            <a
                              href={page.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline truncate flex items-center gap-1"
                            >
                              {page.url}
                              <ExternalLink className="h-3 w-3 flex-shrink-0" />
                            </a>
                          </CardDescription>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deletePage(page.id)}
                          className="text-destructive hover:text-destructive/80 flex-shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {page.description && (
                        <p className="text-sm text-muted-foreground">
                          {page.description}
                        </p>
                      )}

                      <div className="space-y-2">
                        <div className="text-xs font-medium text-muted-foreground">
                          Keywords
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {page.keywords.map((keyword, index) => (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="text-xs"
                            >
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      {pageConnections.length > 0 && (
                        <div className="space-y-2">
                          <div className="text-xs font-medium text-muted-foreground flex items-center gap-1">
                            <Network className="h-3 w-3" />
                            Resonance Connections ({pageConnections.length})
                          </div>
                          <div className="space-y-1 max-h-32 overflow-y-auto">
                            {pageConnections.map((connection, index) => {
                              const connectedPage = getConnectedPage(
                                connection.toPageId,
                              );
                              return connectedPage ? (
                                <div
                                  key={index}
                                  className="flex items-center justify-between text-xs p-2 bg-muted/50 rounded border"
                                >
                                  <span className="truncate flex-1">
                                    {connectedPage.title}
                                  </span>
                                  <Badge
                                    variant="outline"
                                    className="text-xs ml-2"
                                  >
                                    {connection.resonanceScore}
                                  </Badge>
                                </div>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}

                      <div className="text-xs text-muted-foreground">
                        Connection Key:{" "}
                        <code className="bg-muted px-1 rounded">
                          {page.connectionKey}
                        </code>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {/* Business Features Promotion */}
        <div className="mt-16">
          <h2 className="text-2xl font-bold mb-6 text-center">
            Expand Your Impact
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card/50 backdrop-blur border-primary/20 hover:border-primary/40 transition-colors">
              <CardHeader className="text-center">
                <div className="p-3 rounded-full bg-primary/10 border border-primary/20 w-fit mx-auto mb-4">
                  <Award className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-lg">Get Certified</CardTitle>
                <CardDescription>
                  Validate your organization with our resonance certification
                  framework
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button asChild className="w-full">
                  <a href="/certifications">
                    Explore Certifications
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-primary/20 hover:border-primary/40 transition-colors">
              <CardHeader className="text-center">
                <div className="p-3 rounded-full bg-primary/10 border border-primary/20 w-fit mx-auto mb-4">
                  <Handshake className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-lg">Form Partnerships</CardTitle>
                <CardDescription>
                  Connect with like-minded organizations for meaningful
                  collaboration
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button asChild className="w-full">
                  <a href="/partnerships">
                    Explore Partnerships
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-card/50 backdrop-blur border-primary/20 hover:border-primary/40 transition-colors">
              <CardHeader className="text-center">
                <div className="p-3 rounded-full bg-primary/10 border border-primary/20 w-fit mx-auto mb-4">
                  <FileText className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-lg">Create Manifest</CardTitle>
                <CardDescription>
                  Document your vision with the EID Pact Manifest framework
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center">
                <Button asChild className="w-full">
                  <a href="/manifest">
                    Create Manifest
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

        {pages.length === 0 && (
          <Card className="mt-12 bg-card/50 backdrop-blur border-primary/20">
            <CardContent className="text-center py-12">
              <Network className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="text-xl font-semibold mb-2">
                No Pages Registered
              </h3>
              <p className="text-muted-foreground">
                Add your first page to start building the resonance network
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

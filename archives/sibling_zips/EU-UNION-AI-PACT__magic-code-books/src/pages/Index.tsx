
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Link, useNavigate } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { BookOpen, CodeSquare, Search, FileDown, LogOut } from "lucide-react";
import { addBlock, addSnippet, getStats } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

const Index: React.FC = () => {
  const [blockName, setBlockName] = useState("");
  const [snippet, setSnippet] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ blocks: 0, snippets: 0, chapters: 0 });
  const [apiStatus, setApiStatus] = useState(true);
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  // Lade Statistiken beim ersten Render
  useEffect(() => {
    const loadStats = async () => {
      try {
        const statsData = await getStats();
        setStats(statsData);
      } catch (error) {
        console.error("Fehler beim Laden der Statistiken:", error);
      }
    };

    loadStats();
  }, []);

  const handleAddSnippet = async () => {
    if (!blockName.trim() || !snippet.trim()) {
      toast({
        title: "Fehlerhafte Eingabe",
        description: "Block-Name und Code-Snippet werden benötigt.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Erstelle oder finde Block
      const block = await addBlock(blockName);
      
      // Füge Snippet zum Block hinzu
      await addSnippet(block.id!, snippet);
      
      toast({
        title: "Code-Block hinzugefügt",
        description: `Der Block "${blockName}" wurde erfolgreich gespeichert.`,
      });
      
      // Aktualisiere Statistiken
      const newStats = await getStats();
      setStats(newStats);
      
      // Felder zurücksetzen
      setBlockName("");
      setSnippet("");
    } catch (error: any) {
      toast({
        title: "Fehler",
        description: error.message || "Ein Fehler ist aufgetreten. Bitte versuche es erneut.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/auth');
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <div className="flex flex-col">
          <h1 className="text-4xl font-bold tracking-tight">
            Genesis Archivsystem
          </h1>
          <p className="text-lg text-muted-foreground">
            Ein semantisches Archiv für Code-Snippets
          </p>
        </div>
        
        <Button variant="ghost" size="icon" onClick={handleSignOut} className="flex items-center gap-2">
          <LogOut className="h-4 w-4" />
          <span>Abmelden</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>✍️ Code-Snippet Hinzufügen</CardTitle>
            <CardDescription>
              Füge einen neuen Code-Block zum semantischen Archiv hinzu
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label htmlFor="blockName" className="block text-sm font-medium mb-1">
                  Block-Name
                </label>
                <Input 
                  id="blockName"
                  placeholder="z.B. Authentication, DataProcessing, UIComponents..."
                  value={blockName}
                  onChange={(e) => setBlockName(e.target.value)}
                />
              </div>
              <div>
                <label htmlFor="snippet" className="block text-sm font-medium mb-1">
                  Code-Snippet
                </label>
                <Textarea 
                  id="snippet"
                  placeholder="Gib dein Code-Snippet ein..."
                  rows={5}
                  value={snippet}
                  onChange={(e) => setSnippet(e.target.value)}
                  className="font-mono"
                />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={handleAddSnippet}
              disabled={loading}
              className="w-full"
            >
              {loading ? 'Wird hinzugefügt...' : 'Zum Archiv hinzufügen'}
            </Button>
          </CardFooter>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>🧭 Genesis Navigationszentrale</CardTitle>
            <CardDescription>
              Verwalte dein semantisches Wissensarchiv
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="blocks" className="w-full">
              <TabsList className="grid grid-cols-4 mb-4">
                <TabsTrigger value="blocks">Blöcke</TabsTrigger>
                <TabsTrigger value="search">Suche</TabsTrigger>
                <TabsTrigger value="books">Bücher</TabsTrigger>
                <TabsTrigger value="export">Export</TabsTrigger>
              </TabsList>
              <TabsContent value="blocks" className="py-2">
                <p className="text-sm text-muted-foreground mb-4">
                  Verwalte und organisiere deine Code-Blöcke für verschiedene Projekte.
                </p>
                <Link to="/code-blocks">
                  <Button className="w-full flex items-center gap-2">
                    <CodeSquare className="h-4 w-4" />
                    Code-Blöcke anzeigen
                  </Button>
                </Link>
              </TabsContent>
              <TabsContent value="search" className="py-2">
                <p className="text-sm text-muted-foreground mb-4">
                  Durchsuche dein Archiv nach ähnlichen Snippets und semantischen Verbindungen.
                </p>
                <Link to="/search">
                  <Button className="w-full flex items-center gap-2">
                    <Search className="h-4 w-4" />
                    Semantische Suche starten
                  </Button>
                </Link>
              </TabsContent>
              <TabsContent value="books" className="py-2">
                <p className="text-sm text-muted-foreground mb-4">
                  Erzeuge und verwalte automatisch generierte Kapitel aus deinen Code-Blöcken.
                </p>
                <Link to="/books">
                  <Button className="w-full flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Bücher anzeigen
                  </Button>
                </Link>
              </TabsContent>
              <TabsContent value="export" className="py-2">
                <p className="text-sm text-muted-foreground mb-4">
                  Exportiere deine Kapitel in verschiedenen Formaten (PDF, EPUB, HTML, ZIP).
                </p>
                <Link to="/export">
                  <Button className="w-full flex items-center gap-2">
                    <FileDown className="h-4 w-4" />
                    Export-Optionen anzeigen
                  </Button>
                </Link>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      <Separator className="my-10" />

      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">Genesis Archivsystem Status</h2>
        <p className="text-muted-foreground mb-6">
          Das System ist bereit für die semantische Codierung und Kapitelgenerierung
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="text-center p-4">
            <CardTitle className="text-xl">Code-Blöcke</CardTitle>
            <p className="text-3xl font-bold my-2">{stats.blocks}</p>
          </Card>
          <Card className="text-center p-4">
            <CardTitle className="text-xl">Snippets</CardTitle>
            <p className="text-3xl font-bold my-2">{stats.snippets}</p>
          </Card>
          <Card className="text-center p-4">
            <CardTitle className="text-xl">Kapitel</CardTitle>
            <p className="text-3xl font-bold my-2">{stats.chapters}</p>
          </Card>
          <Card className="text-center p-4">
            <CardTitle className="text-xl">API-Status</CardTitle>
            <p className={`text-xl font-bold my-2 ${apiStatus ? 'text-green-500' : 'text-red-500'}`}>
              {apiStatus ? 'Bereit' : 'Offline'}
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Index;

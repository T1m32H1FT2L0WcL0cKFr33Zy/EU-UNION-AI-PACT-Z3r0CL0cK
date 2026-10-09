
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Download, FileArchive, FileText, FileJson } from "lucide-react";
import { Link } from 'react-router-dom';
import { exportAllChaptersAsZip } from '@/services/api';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const Export: React.FC = () => {
  const [exportFormat, setExportFormat] = useState("zip");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleExport = async () => {
    setLoading(true);
    try {
      switch (exportFormat) {
        case 'zip':
          const { url, filename } = await exportAllChaptersAsZip();
          // Erstelle einen temporären Link zum Herunterladen
          const a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          break;
        default:
          throw new Error("Nicht unterstütztes Format");
      }
      
      toast({
        title: "Export erfolgreich",
        description: "Deine Kapitel wurden erfolgreich exportiert."
      });
    } catch (error: any) {
      toast({
        title: "Fehler beim Exportieren",
        description: error.message || "Ein unbekannter Fehler ist aufgetreten.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="flex items-center mb-8">
        <Link to="/">
          <Button variant="outline" size="sm" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Zurück
          </Button>
        </Link>
        <h1 className="text-3xl font-bold ml-4">Export-Optionen</h1>
      </div>

      <div className="mb-6">
        <p className="text-muted-foreground">
          Exportiere deine gesammelten Kapitel und Code-Blöcke in verschiedenen Formaten für die Verwendung in anderen Anwendungen oder zur Archivierung.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileArchive className="h-5 w-5" />
              ZIP-Archiv
            </CardTitle>
            <CardDescription>
              Alle Kapitel in einem komprimierten ZIP-Archiv
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Enthält alle generierten Kapitel in ihrem jeweiligen Format (HTML, Markdown, Text) in einer einzelnen ZIP-Datei.
            </p>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={() => { setExportFormat("zip"); handleExport(); }}
              disabled={loading} 
              className="w-full flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              {loading ? 'Wird exportiert...' : 'Als ZIP exportieren'}
            </Button>
          </CardFooter>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Komplettes Buch
            </CardTitle>
            <CardDescription>
              Alle Kapitel als ein zusammenhängendes Buch
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Kombiniert alle deine Kapitel zu einem einzigen Dokument mit Inhaltsverzeichnis.
            </p>
            <Select disabled defaultValue="html">
              <SelectTrigger>
                <SelectValue placeholder="Format auswählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pdf">PDF</SelectItem>
                <SelectItem value="html">HTML</SelectItem>
                <SelectItem value="epub">EPUB</SelectItem>
                <SelectItem value="md">Markdown</SelectItem>
              </SelectContent>
            </Select>
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline"
              disabled={true}
              className="w-full flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Demnächst verfügbar
            </Button>
          </CardFooter>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileJson className="h-5 w-5" />
              JSON-Export
            </CardTitle>
            <CardDescription>
              Alle Daten als strukturiertes JSON
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Exportiert alle Code-Blöcke, Snippets und Kapitel als strukturierte JSON-Datei für den Import in andere Anwendungen oder zur Datenanalyse.
            </p>
          </CardContent>
          <CardFooter>
            <Button 
              variant="outline"
              disabled={true}
              className="w-full flex items-center gap-2"
            >
              <Download className="h-4 w-4" />
              Demnächst verfügbar
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export default Export;

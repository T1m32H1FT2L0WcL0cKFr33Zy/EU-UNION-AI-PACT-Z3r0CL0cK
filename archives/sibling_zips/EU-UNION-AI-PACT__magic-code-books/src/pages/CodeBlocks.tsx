
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, BookOpen, Plus, Trash2 } from "lucide-react";
import { Link } from 'react-router-dom';
import { getBlocks, CodeBlock, getSnippets, generateChapter } from '@/services/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from '@/integrations/supabase/client';

const CodeBlocks: React.FC = () => {
  const [blocks, setBlocks] = useState<CodeBlock[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBlock, setSelectedBlock] = useState<CodeBlock | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [snippets, setSnippets] = useState<any[]>([]);
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [selectedFormat, setSelectedFormat] = useState("html");
  const [openGenerateDialog, setOpenGenerateDialog] = useState(false);
  const { toast } = useToast();
  
  // Lade Blöcke aus der Datenbank
  const loadBlocks = async () => {
    setLoading(true);
    try {
      const data = await getBlocks();
      setBlocks(data);
    } catch (error) {
      toast({
        title: "Fehler beim Laden der Code-Blöcke",
        description: "Bitte versuche es später erneut.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBlocks();
  }, []);

  // Zeige Snippets für einen ausgewählten Block
  const viewSnippets = async (block: CodeBlock) => {
    setSelectedBlock(block);
    setOpenDialog(true);
    try {
      const data = await getSnippets(block.id!);
      setSnippets(data);
    } catch (error) {
      toast({
        title: "Fehler beim Laden der Snippets",
        description: "Bitte versuche es später erneut.",
        variant: "destructive"
      });
    }
  };

  // Lösche einen Block
  const deleteBlock = async (id: string) => {
    try {
      const { error } = await supabase
        .from('code_blocks')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      
      // Aktualisiere die Block-Liste
      loadBlocks();
      
      toast({
        title: "Block gelöscht",
        description: "Der Code-Block wurde erfolgreich gelöscht."
      });
    } catch (error) {
      toast({
        title: "Fehler beim Löschen des Blocks",
        description: "Bitte versuche es später erneut.",
        variant: "destructive"
      });
    }
  };

  // Öffne Dialog zur Kapitelgenerierung
  const openGenerateChapterDialog = (block: CodeBlock) => {
    setSelectedBlock(block);
    setOpenGenerateDialog(true);
  };

  // Kapitel generieren
  const handleGenerateChapter = async () => {
    if (!selectedBlock || !selectedBlock.id) return;
    
    setGeneratingFor(selectedBlock.id);
    setOpenGenerateDialog(false);
    
    try {
      await generateChapter(selectedBlock.id, selectedFormat);
      
      toast({
        title: "Kapitel generiert",
        description: "Das Kapitel wurde erfolgreich erstellt und ist unter 'Bücher' verfügbar."
      });
    } catch (error: any) {
      toast({
        title: "Fehler bei der Kapitelgenerierung",
        description: error.message || "Ein unbekannter Fehler ist aufgetreten.",
        variant: "destructive"
      });
    } finally {
      setGeneratingFor(null);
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
        <h1 className="text-3xl font-bold ml-4">Code-Blöcke</h1>
      </div>

      <div className="mb-6">
        <p className="text-muted-foreground">
          Hier findest du alle deine gespeicherten Code-Blöcke. Wähle einen Block aus, um die darin enthaltenen Snippets anzuzeigen oder ein Kapitel zu generieren.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : blocks.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl font-semibold mb-4">Noch keine Code-Blöcke vorhanden</p>
          <p className="text-muted-foreground mb-6">Füge deine ersten Code-Snippets hinzu, um zu beginnen</p>
          <Link to="/">
            <Button>Neuen Block hinzufügen</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {blocks.map((block) => (
            <Card key={block.id} className="shadow-sm">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle>{block.block_name}</CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="h-8 w-8 p-0" 
                    onClick={() => deleteBlock(block.id!)}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  {block.created_at && `Erstellt am ${new Date(block.created_at).toLocaleDateString()}`}
                </p>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => viewSnippets(block)}>Anzeigen</Button>
                <Button 
                  onClick={() => openGenerateChapterDialog(block)} 
                  className="flex items-center gap-2"
                  disabled={generatingFor === block.id}
                >
                  {generatingFor === block.id ? (
                    <>Generiere...</>
                  ) : (
                    <>
                      <BookOpen className="h-4 w-4" />
                      Kapitel generieren
                    </>
                  )}
                </Button>
              </CardFooter>
            </Card>
          ))}

          {/* Block zum Hinzufügen eines neuen Blocks */}
          <Link to="/">
            <Card className="shadow-sm h-full flex flex-col justify-center items-center border-dashed cursor-pointer hover:bg-gray-50 transition-colors">
              <div className="py-12 text-center">
                <div className="mx-auto rounded-full bg-primary/10 p-3 mb-4">
                  <Plus className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold">Neuen Block hinzufügen</h3>
                <p className="text-muted-foreground">Erstelle einen neuen Code-Block</p>
              </div>
            </Card>
          </Link>
        </div>
      )}

      {/* Dialog für Snippets */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Snippets für Block: {selectedBlock?.block_name}</DialogTitle>
            <DialogDescription>
              Alle Code-Snippets, die in diesem Block gespeichert sind
            </DialogDescription>
          </DialogHeader>
          
          {snippets.length === 0 ? (
            <div className="py-6 text-center">
              <p className="text-muted-foreground">Keine Snippets in diesem Block gefunden.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Snippet</TableHead>
                  <TableHead className="w-[120px]">Erstellt am</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {snippets.map((snippet) => (
                  <TableRow key={snippet.id}>
                    <TableCell>
                      <pre className="whitespace-pre-wrap font-mono text-sm p-2 bg-gray-100 rounded overflow-x-auto max-w-full">
                        {snippet.snippet}
                      </pre>
                    </TableCell>
                    <TableCell>{new Date(snippet.created_at).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>Schließen</Button>
            <Link to="/">
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Snippet hinzufügen
              </Button>
            </Link>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Dialog für Kapitel-Generierung */}
      <Dialog open={openGenerateDialog} onOpenChange={setOpenGenerateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Kapitel generieren für: {selectedBlock?.block_name}</DialogTitle>
            <DialogDescription>
              Wähle das Format für die Generierung des Kapitels
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <Select value={selectedFormat} onValueChange={setSelectedFormat}>
              <SelectTrigger>
                <SelectValue placeholder="Format auswählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="html">HTML</SelectItem>
                <SelectItem value="md">Markdown</SelectItem>
                <SelectItem value="text">Text</SelectItem>
              </SelectContent>
            </Select>
            
            <p className="text-sm text-muted-foreground mt-4">
              Das System wird GPT-4 verwenden, um ein strukturiertes Kapitel aus deinen Code-Snippets zu generieren.
              Dies kann einige Momente dauern.
            </p>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenGenerateDialog(false)}>Abbrechen</Button>
            <Button onClick={handleGenerateChapter} className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Kapitel generieren
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CodeBlocks;

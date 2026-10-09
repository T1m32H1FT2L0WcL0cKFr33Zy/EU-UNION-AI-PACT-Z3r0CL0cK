
import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, BookOpen, Download, Eye } from "lucide-react";
import { Link } from 'react-router-dom';
import { getBooks, exportBook, Book } from '@/services/api';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const Books: React.FC = () => {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [openDialog, setOpenDialog] = useState(false);
  const { toast } = useToast();
  
  // Lade Bücher aus der Datenbank
  const loadBooks = async () => {
    setLoading(true);
    try {
      const data = await getBooks();
      setBooks(data);
    } catch (error) {
      toast({
        title: "Fehler beim Laden der Bücher",
        description: "Bitte versuche es später erneut.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  // Zeige Buchinhalt
  const viewBook = (book: Book) => {
    setSelectedBook(book);
    setOpenDialog(true);
  };

  // Exportiere Buch als Datei
  const handleExport = async (book: Book) => {
    try {
      const { url, filename } = await exportBook(book.id!);
      
      // Erstelle einen temporären Link zum Herunterladen
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      toast({
        title: "Export erfolgreich",
        description: `Das Buch "${book.title}" wurde als ${book.format} exportiert.`
      });
    } catch (error) {
      toast({
        title: "Fehler beim Exportieren",
        description: "Das Buch konnte nicht exportiert werden.",
        variant: "destructive"
      });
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
        <h1 className="text-3xl font-bold ml-4">Generierte Bücher</h1>
      </div>

      <div className="mb-6">
        <p className="text-muted-foreground">
          Hier findest du alle deine generierten Kapitel und Bücher. Du kannst sie anzeigen oder in verschiedenen Formaten exportieren.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        </div>
      ) : books.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-xl font-semibold mb-4">Noch keine Bücher vorhanden</p>
          <p className="text-muted-foreground mb-6">Generiere dein erstes Kapitel aus einem Code-Block</p>
          <Link to="/code-blocks">
            <Button className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Zu den Code-Blöcken
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {books.map((book) => (
            <Card key={book.id} className="shadow-sm">
              <CardHeader>
                <CardTitle className="line-clamp-2">{book.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">
                  Format: <span className="font-mono bg-gray-100 px-1 rounded">{book.format}</span>
                </p>
                <p className="text-muted-foreground">
                  {book.created_at && `Erstellt am ${new Date(book.created_at).toLocaleDateString()}`}
                </p>
              </CardContent>
              <CardFooter className="flex justify-between">
                <Button variant="outline" onClick={() => viewBook(book)} className="flex items-center gap-2">
                  <Eye className="h-4 w-4" />
                  Anzeigen
                </Button>
                <Button onClick={() => handleExport(book)} className="flex items-center gap-2">
                  <Download className="h-4 w-4" />
                  Exportieren
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}

      {/* Dialog für Buchinhalt */}
      <Dialog open={openDialog} onOpenChange={setOpenDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedBook?.title}</DialogTitle>
            <DialogDescription>
              Format: {selectedBook?.format} | Erstellt am: {selectedBook?.created_at && new Date(selectedBook.created_at).toLocaleDateString()}
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            {selectedBook?.format === 'html' ? (
              <div dangerouslySetInnerHTML={{ __html: selectedBook.content }} />
            ) : (
              <pre className="whitespace-pre-wrap font-serif text-sm p-4 bg-gray-50 rounded">
                {selectedBook?.content}
              </pre>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpenDialog(false)}>Schließen</Button>
            <Button onClick={() => selectedBook && handleExport(selectedBook)} className="flex items-center gap-2">
              <Download className="h-4 w-4" />
              Exportieren
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Books;

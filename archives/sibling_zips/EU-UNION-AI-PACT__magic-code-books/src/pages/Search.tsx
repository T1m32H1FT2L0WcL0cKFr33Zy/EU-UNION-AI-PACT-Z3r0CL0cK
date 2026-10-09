
import React, { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Search as SearchIcon, Code } from "lucide-react";
import { Link } from 'react-router-dom';
import { searchSnippet, SearchResult } from '@/services/api';

const Search: React.FC = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!query.trim()) {
      toast({
        title: "Leere Suchanfrage",
        description: "Bitte gib einen Suchbegriff ein.",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      const searchResults = await searchSnippet({ query, limit: 10 });
      setResults(searchResults);
      setSearched(true);
    } catch (error: any) {
      toast({
        title: "Fehler bei der Suche",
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
        <h1 className="text-3xl font-bold ml-4">Semantische Suche</h1>
      </div>

      <div className="mb-8">
        <p className="text-muted-foreground mb-4">
          Durchsuche dein semantisches Archiv nach Code-Snippets und verwandten Konzepten. Das System versteht die Bedeutung deiner Anfrage und findet ähnliche Inhalte.
        </p>
        
        <div className="flex gap-2">
          <Input
            placeholder="Suche nach Konzepten, Technologien oder Codebeispielen..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="flex-1"
          />
          <Button 
            onClick={handleSearch}
            disabled={loading}
            className="flex items-center gap-2"
          >
            {loading ? (
              <>Suche läuft...</>
            ) : (
              <>
                <SearchIcon className="h-4 w-4" />
                Suchen
              </>
            )}
          </Button>
        </div>
      </div>

      {searched && (
        <div>
          <h2 className="text-xl font-semibold mb-4">Suchergebnisse</h2>
          
          {results.length === 0 ? (
            <div className="text-center py-12 bg-gray-50 rounded-lg">
              <p className="text-lg font-medium">Keine Ergebnisse gefunden</p>
              <p className="text-muted-foreground">Versuche andere Suchbegriffe oder füge mehr Snippets hinzu.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((result) => (
                <Card key={result.id} className="overflow-hidden">
                  <CardContent className="p-6">
                    <div className="mb-4">
                      <span className="inline-flex items-center rounded-md bg-primary/10 px-2 py-1 text-xs font-medium text-primary ring-1 ring-inset ring-primary/20 mr-2">
                        {result.block_name}
                      </span>
                      <span className="text-muted-foreground text-sm">Relevanz: {(result.relevance_score * 100).toFixed(1)}%</span>
                    </div>
                    
                    <pre className="bg-gray-900 text-gray-50 p-4 rounded overflow-x-auto">
                      <code className="whitespace-pre-wrap">{result.snippet}</code>
                    </pre>

                    <div className="mt-4 flex justify-end">
                      <Link to={`/code-blocks`}>
                        <Button variant="outline" size="sm" className="flex items-center gap-2">
                          <Code className="h-4 w-4" />
                          Zu Block gehen
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Search;

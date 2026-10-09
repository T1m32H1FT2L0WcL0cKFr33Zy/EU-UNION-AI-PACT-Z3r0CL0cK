
import { supabase } from "@/integrations/supabase/client";

// Base URL für API-Anfragen - würde für die Produktion aktualisiert werden
const BASE_URL = "https://ndzfbduynswmjikbfiuo.functions.supabase.co/functions/v1";

// Interface für den Code-Block
interface CodeBlock {
  id?: string;
  user_id?: string;
  block_name: string;
  created_at?: string;
  updated_at?: string;
}

// Interface für Snippets
interface Snippet {
  id?: string;
  block_id: string;
  user_id?: string;
  snippet: string;
  created_at?: string;
  updated_at?: string;
}

// Interface für Buch/Kapitel
interface Book {
  id?: string;
  user_id?: string;
  block_id: string;
  title: string;
  content: string;
  format: string;
  created_at?: string;
}

// Interface für Suchparameter
interface SearchParams {
  query: string;
  limit?: number;
}

// Interface für Suchergebnisse
interface SearchResult {
  snippet: string;
  block_name: string;
  relevance_score: number;
  id: string;
  block_id: string;
}

/**
 * Fügt einen neuen Code-Block hinzu
 * @param block_name Name des Blocks
 * @returns Promise mit dem erstellten Block
 */
export async function addBlock(block_name: string): Promise<CodeBlock> {
  try {
    // Hole aktuelle Benutzer-ID
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Nicht eingeloggt");
    
    const { data, error } = await supabase
      .from('code_blocks')
      .insert({ block_name, user_id: user.id })
      .select()
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error("Fehler beim Hinzufügen des Blocks:", error);
    throw error;
  }
}

/**
 * Holt alle Code-Blöcke des eingeloggten Benutzers
 * @returns Promise mit einer Liste von Code-Blöcken
 */
export async function getBlocks(): Promise<CodeBlock[]> {
  try {
    const { data, error } = await supabase
      .from('code_blocks')
      .select('*')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Fehler beim Abrufen der Blöcke:", error);
    throw error;
  }
}

/**
 * Fügt ein neues Code-Snippet zu einem bestimmten Block hinzu
 * @param block_id ID des Blocks, zu dem das Snippet hinzugefügt werden soll
 * @param snippet Der Code-Snippet, der hinzugefügt werden soll
 * @returns Promise mit dem erstellten Snippet
 */
export async function addSnippet(block_id: string, snippet: string): Promise<Snippet> {
  try {
    // Hole aktuelle Benutzer-ID
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Nicht eingeloggt");
    
    const { data, error } = await supabase
      .from('snippets')
      .insert({ block_id, snippet, user_id: user.id })
      .select()
      .single();
    
    if (error) throw error;

    // Indiziere das Snippet für die semantische Suche
    try {
      const token = (await supabase.auth.getSession()).data.session?.access_token;
      if (!token) throw new Error("Kein Zugangstoken verfügbar");

      await fetch(`${BASE_URL}/index-snippet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ snippet_id: data.id })
      });
    } catch (indexingError) {
      console.warn("Indexierung des Snippets fehlgeschlagen:", indexingError);
      // Fehler bei der Indizierung sollten den Hauptvorgang nicht beeinflussen
    }
    
    return data;
  } catch (error) {
    console.error("Fehler beim Hinzufügen des Snippets:", error);
    throw error;
  }
}

/**
 * Holt alle Snippets für einen bestimmten Block
 * @param block_id ID des Blocks
 * @returns Promise mit einer Liste von Snippets
 */
export async function getSnippets(block_id: string): Promise<Snippet[]> {
  try {
    const { data, error } = await supabase
      .from('snippets')
      .select('*')
      .eq('block_id', block_id)
      .order('created_at', { ascending: true });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Fehler beim Abrufen der Snippets:", error);
    throw error;
  }
}

/**
 * Generiert ein Kapitel aus einem bestimmten Block
 * @param block_id ID des Blocks, aus dem ein Kapitel generiert werden soll
 * @param format Das gewünschte Ausgabeformat ('pdf', 'md', 'epub', 'html')
 * @returns Promise mit den Kapiteldaten
 */
export async function generateChapter(block_id: string, format: string = 'html'): Promise<Book> {
  try {
    // Hole das Access Token für die Authentifizierung
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    if (!token) throw new Error("Kein Zugangstoken verfügbar");
    
    // Rufe die Edge Function auf
    const response = await fetch(`${BASE_URL}/generate-chapter`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ block_id, format })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`HTTP-Fehler! Status: ${response.status}. Nachricht: ${errorData.error || "Unbekannter Fehler"}`);
    }
    
    const data = await response.json();
    if (!data.success) throw new Error(data.error || "Fehler bei der Kapitelerzeugung");
    
    return data.book;
  } catch (error) {
    console.error("Fehler beim Generieren des Kapitels:", error);
    throw error;
  }
}

/**
 * Holt alle Bücher des eingeloggten Benutzers
 * @returns Promise mit einer Liste von Büchern
 */
export async function getBooks(): Promise<Book[]> {
  try {
    const { data, error } = await supabase
      .from('books')
      .select('*, code_blocks!inner(*)')
      .order('created_at', { ascending: false });
    
    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Fehler beim Abrufen der Bücher:", error);
    throw error;
  }
}

/**
 * Sucht nach Snippets basierend auf einem Query
 * @param params Suchparameter mit Query-Text und optionalem Ergebnislimit
 * @returns Promise mit den Suchergebnissen
 */
export async function searchSnippet(params: SearchParams): Promise<SearchResult[]> {
  try {
    const { query, limit = 5 } = params;
    
    // Hole das Access Token für die Authentifizierung
    const token = (await supabase.auth.getSession()).data.session?.access_token;
    if (!token) throw new Error("Kein Zugangstoken verfügbar");
    
    // Rufe die semantische Suche auf
    const response = await fetch(`${BASE_URL}/semantic-search`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ query, limit })
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`HTTP-Fehler! Status: ${response.status}. Nachricht: ${errorData.error || "Unbekannter Fehler"}`);
    }
    
    const data = await response.json();
    if (!data.success) throw new Error(data.error || "Fehler bei der semantischen Suche");
    
    return data.results;
  } catch (error) {
    console.error("Fehler bei der Suche nach Snippets:", error);
    throw error;
  }
}

/**
 * Zählt die Anzahl der Code-Blöcke, Snippets und Kapitel des eingeloggten Benutzers
 * @returns Promise mit Statistikdaten
 */
export async function getStats(): Promise<{ blocks: number, snippets: number, chapters: number }> {
  try {
    // Blöcke zählen
    const { count: blockCount, error: blockError } = await supabase
      .from('code_blocks')
      .select('*', { count: 'exact', head: true });
    
    if (blockError) throw blockError;
    
    // Snippets zählen
    const { count: snippetCount, error: snippetError } = await supabase
      .from('snippets')
      .select('*', { count: 'exact', head: true });
    
    if (snippetError) throw snippetError;
    
    // Kapitel/Bücher zählen
    const { count: chapterCount, error: chapterError } = await supabase
      .from('books')
      .select('*', { count: 'exact', head: true });
    
    if (chapterError) throw chapterError;
    
    return {
      blocks: blockCount || 0,
      snippets: snippetCount || 0,
      chapters: chapterCount || 0
    };
  } catch (error) {
    console.error("Fehler beim Abrufen der Statistiken:", error);
    return { blocks: 0, snippets: 0, chapters: 0 };
  }
}

/**
 * Exportiert einen generiertes Kapitel als Datei
 * @param book_id ID des Buches/Kapitels
 * @returns Promise mit den Dateidaten
 */
export async function exportBook(book_id: string): Promise<{ url: string, filename: string }> {
  try {
    // Hole das Buch aus der Datenbank
    const { data: book, error } = await supabase
      .from('books')
      .select('*')
      .eq('id', book_id)
      .single();
    
    if (error) throw error;
    if (!book) throw new Error("Buch nicht gefunden");

    // Je nach Format die entsprechende Datei erstellen
    let fileType: string;
    let contentType: string;
    
    switch (book.format) {
      case 'html':
        fileType = 'html';
        contentType = 'text/html';
        break;
      case 'md':
        fileType = 'md';
        contentType = 'text/markdown';
        break;
      default:
        fileType = 'txt';
        contentType = 'text/plain';
    }

    // Dateiname generieren
    const sanitizedTitle = book.title.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const filename = `${sanitizedTitle}.${fileType}`;
    
    // Blob erstellen und URL generieren
    const blob = new Blob([book.content], { type: contentType });
    const url = URL.createObjectURL(blob);
    
    return { url, filename };
  } catch (error) {
    console.error("Fehler beim Exportieren des Buches:", error);
    throw error;
  }
}

/**
 * Prüft, ob die API verfügbar ist
 * @returns Promise mit dem Status der API
 */
export async function checkApiStatus(): Promise<boolean> {
  try {
    // In einer vollständigen Implementierung würde hier ein Ping an den API-Server gesendet werden
    return true;
  } catch (error) {
    console.error("API ist nicht verfügbar:", error);
    return false;
  }
}

/**
 * Exportiert alle Kapitel als ZIP-Archiv
 * @returns Promise mit den ZIP-Dateidaten
 */
export async function exportAllChaptersAsZip(): Promise<{ url: string, filename: string }> {
  try {
    // In einer vollständigen Implementierung würde hier ein ZIP-Archiv erstellt werden
    // Das würde typischerweise eine Edge Function nutzen
    
    // Mock-Implementierung für jetzt
    return {
      url: "data:application/zip;base64,UEsDBBQAAAAAACYAAAAAAAAAAAAAAAAAAA==", // Leeres ZIP
      filename: "genesis_archive_export.zip"
    };
  } catch (error) {
    console.error("Fehler beim Exportieren aller Kapitel:", error);
    throw error;
  }
}

// Exportiere Typen zur Verwendung in Komponenten
export type { CodeBlock, Snippet, SearchParams, Book, SearchResult };

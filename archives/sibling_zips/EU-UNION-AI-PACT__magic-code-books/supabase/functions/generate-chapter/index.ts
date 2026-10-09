
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Configuration, OpenAIApi } from "https://esm.sh/openai@3.2.1";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Konfiguriere Supabase und OpenAI
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const openaiKey = Deno.env.get("OPENAI_API_KEY") || "";
    
    if (!supabaseUrl || !supabaseKey || !openaiKey) {
      throw new Error("Erforderliche Umgebungsvariablen fehlen");
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    const openaiConfig = new Configuration({ apiKey: openaiKey });
    const openai = new OpenAIApi(openaiConfig);

    // Extrahiere Daten aus der Anfrage
    const { block_id, format } = await req.json();
    
    if (!block_id) {
      throw new Error("block_id ist erforderlich");
    }

    console.log(`Generiere Kapitel für Block ID: ${block_id} im Format: ${format}`);

    // Hole Informationen über den Block
    const { data: blockData, error: blockError } = await supabase
      .from('code_blocks')
      .select('*')
      .eq('id', block_id)
      .single();
    
    if (blockError) throw blockError;
    
    // Hole alle Snippets für diesen Block
    const { data: snippetsData, error: snippetsError } = await supabase
      .from('snippets')
      .select('*')
      .eq('block_id', block_id);
    
    if (snippetsError) throw snippetsError;

    // Erstelle einen strukturierten Prompt für OpenAI
    const blockName = blockData.block_name;
    const snippets = snippetsData.map((s) => s.snippet).join('\n\n');
    
    const prompt = `
Erstelle ein Kapitel für ein technisches Buch zum Thema "${blockName}".
Basiere den Inhalt auf den folgenden Code-Snippets und erkläre sie ausführlich:

${snippets}

Das Kapitel sollte folgendes enthalten:
1. Eine Einführung zum Thema
2. Erklärung der Konzepte
3. Detaillierte Analyse der bereitgestellten Code-Snippets
4. Best Practices und Optimierungsvorschläge
5. Fazit und weiterführende Ressourcen

Formatiere das Ergebnis als ${format === 'md' ? 'Markdown' : format === 'html' ? 'HTML' : 'normaler Text'}.
`;

    // Generiere das Kapitel mit OpenAI
    const response = await openai.createCompletion({
      model: "gpt-4o-mini", // Verwende das aktuelle Modell
      prompt,
      max_tokens: 2000,
      temperature: 0.7,
    });

    if (!response.data.choices || response.data.choices.length === 0) {
      throw new Error("Keine Antwort von OpenAI erhalten");
    }

    const content = response.data.choices[0].text || "";
    const title = `${blockName} - Genesis Kapitel`;
    
    // Speichere das generierte Kapitel in der Datenbank
    const { data: bookData, error: bookError } = await supabase
      .from('books')
      .insert({
        title,
        content,
        format,
        block_id,
        user_id: blockData.user_id
      })
      .select()
      .single();
    
    if (bookError) throw bookError;

    // Rückgabe des generierten Kapitels
    return new Response(
      JSON.stringify({
        success: true,
        book: bookData
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error("Fehler bei der Kapitelgenerierung:", error.message);
    
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});

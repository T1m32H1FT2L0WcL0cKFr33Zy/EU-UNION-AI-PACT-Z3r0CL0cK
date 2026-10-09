
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { QdrantClient } from "https://esm.sh/@qdrant/js-client-rest@1.6.0";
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
    // Konfiguriere Supabase, OpenAI und Qdrant
    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
    const openaiKey = Deno.env.get("OPENAI_API_KEY") || "";
    const qdrantUrl = Deno.env.get("QDRANT_URL") || "https://example.qdrant.tech";
    const qdrantApiKey = Deno.env.get("QDRANT_API_KEY") || "";
    
    if (!supabaseUrl || !supabaseKey || !openaiKey || !qdrantUrl || !qdrantApiKey) {
      throw new Error("Erforderliche Umgebungsvariablen fehlen");
    }
    
    const supabase = createClient(supabaseUrl, supabaseKey);
    const openaiConfig = new Configuration({ apiKey: openaiKey });
    const openai = new OpenAIApi(openaiConfig);
    const qdrant = new QdrantClient({ url: qdrantUrl, apiKey: qdrantApiKey });

    // Extrahiere Daten aus der Anfrage
    const { query, limit = 5 } = await req.json();
    
    if (!query) {
      throw new Error("Suchanfrage ist erforderlich");
    }

    console.log(`Semantische Suche für: "${query}" mit Limit: ${limit}`);

    // Generiere Embedding für die Suchanfrage mit OpenAI
    const embeddingResponse = await openai.createEmbedding({
      model: "text-embedding-ada-002",
      input: query,
    });

    const queryEmbedding = embeddingResponse.data.data[0].embedding;

    // Suche ähnliche Snippets in Qdrant
    const searchResult = await qdrant.search("snippets", {
      vector: queryEmbedding,
      limit: limit,
      with_payload: true
    });

    // Hole die Snippet-IDs aus den Suchergebnissen
    const snippetIds = searchResult.map(result => result.payload.snippet_id);

    // Hole die vollständigen Snippet-Daten aus Supabase
    const { data: snippetsData, error: snippetsError } = await supabase
      .from('snippets')
      .select('*, code_blocks!inner(*)')
      .in('id', snippetIds);
    
    if (snippetsError) throw snippetsError;

    // Kombiniere die Ergebnisse aus Qdrant (für Relevanz) und Supabase (für vollständige Daten)
    const results = searchResult.map(result => {
      const snippetData = snippetsData.find(s => s.id === result.payload.snippet_id);
      return {
        ...snippetData,
        relevance_score: result.score
      };
    });

    // Rückgabe der Suchergebnisse
    return new Response(
      JSON.stringify({
        success: true,
        results
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error("Fehler bei der semantischen Suche:", error.message);
    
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

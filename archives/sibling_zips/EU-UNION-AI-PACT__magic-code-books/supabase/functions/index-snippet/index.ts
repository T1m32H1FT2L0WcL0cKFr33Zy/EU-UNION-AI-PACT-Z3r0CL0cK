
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
    const { snippet_id } = await req.json();
    
    if (!snippet_id) {
      throw new Error("snippet_id ist erforderlich");
    }

    console.log(`Indiziere Snippet mit ID: ${snippet_id}`);

    // Hole das Snippet aus der Datenbank
    const { data: snippetData, error: snippetError } = await supabase
      .from('snippets')
      .select('*')
      .eq('id', snippet_id)
      .single();
    
    if (snippetError) throw snippetError;

    // Generiere Embedding für das Snippet mit OpenAI
    const embeddingResponse = await openai.createEmbedding({
      model: "text-embedding-ada-002",
      input: snippetData.snippet,
    });

    const embedding = embeddingResponse.data.data[0].embedding;

    // Speichere das Embedding in Qdrant
    await qdrant.upsertPoints("snippets", {
      points: [
        {
          id: snippet_id,
          vector: embedding,
          payload: {
            snippet_id: snippet_id,
            block_id: snippetData.block_id
          }
        }
      ]
    });

    // Rückgabe des Erfolgs
    return new Response(
      JSON.stringify({
        success: true,
        message: `Snippet ${snippet_id} erfolgreich indiziert`
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error("Fehler bei der Snippet-Indizierung:", error.message);
    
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

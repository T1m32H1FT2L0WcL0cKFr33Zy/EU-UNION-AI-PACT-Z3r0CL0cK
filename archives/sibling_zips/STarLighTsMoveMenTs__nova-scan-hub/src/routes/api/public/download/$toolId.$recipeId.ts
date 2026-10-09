import { createFileRoute } from "@tanstack/react-router";

const MIME: Record<string, string> = {
  sh: "text/x-shellscript",
  yml: "text/yaml",
  yaml: "text/yaml",
  json: "application/json",
};

export const Route = createFileRoute("/api/public/download/$toolId/$recipeId")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: recipe } = await supabaseAdmin
          .from("install_recipes")
          .select("id, title, script, file_extension, install_type, tool_id, tools(slug,name)")
          .eq("id", params.recipeId)
          .eq("tool_id", params.toolId)
          .maybeSingle();

        if (!recipe || !recipe.script) {
          return new Response("Not found", { status: 404 });
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const tool = (recipe as any).tools as { slug: string } | null;
        const ext = recipe.file_extension || "sh";
        const filename = `${tool?.slug ?? "install"}-${recipe.install_type}.${ext}`;
        return new Response(recipe.script, {
          headers: {
            "Content-Type": MIME[ext] ?? "text/plain",
            "Content-Disposition": `attachment; filename="${filename}"`,
          },
        });
      },
    },
  },
});

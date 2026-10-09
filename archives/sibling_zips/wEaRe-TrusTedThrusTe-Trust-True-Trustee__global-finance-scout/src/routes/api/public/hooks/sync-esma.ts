import { createFileRoute } from "@tanstack/react-router";
import { syncEsmaCasp } from "@/lib/sync.functions";

export const Route = createFileRoute("/api/public/hooks/sync-esma")({
  server: {
    handlers: {
      POST: async () => {
        const result = await syncEsmaCasp();
        return new Response(JSON.stringify(result), {
          status: result.ok ? 200 : 500,
          headers: { "Content-Type": "application/json" },
        });
      },
      GET: async () => {
        const result = await syncEsmaCasp();
        return new Response(JSON.stringify(result), {
          status: result.ok ? 200 : 500,
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});

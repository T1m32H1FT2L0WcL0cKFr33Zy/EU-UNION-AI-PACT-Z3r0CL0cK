import { createFileRoute } from "@tanstack/react-router";

// Idempotent bootstrap: erstellt den fixen Admin-Account beim ersten Login.
// Wird von der Login-Seite ohne Auth aufgerufen.
export const Route = createFileRoute("/api/public/bootstrap-admin")({
  server: {
    handlers: {
      POST: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const email = "admin@shinehealthcare.local";
        const password = "ShineHealthCare123";

        // Existiert bereits?
        const { data: list } = await supabaseAdmin.auth.admin.listUsers({
          page: 1,
          perPage: 200,
        });
        const existing = list?.users?.find((u) => u.email === email);

        let userId: string | undefined = existing?.id;
        if (!existing) {
          const { data: created, error } = await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: { username: "ShineHealthCareAdmin" },
          });
          if (error) {
            return new Response(JSON.stringify({ ok: false, error: error.message }), {
              status: 500,
              headers: { "Content-Type": "application/json" },
            });
          }
          userId = created.user?.id;
        }

        if (userId) {
          await supabaseAdmin
            .from("user_roles")
            .upsert({ user_id: userId, role: "admin" }, { onConflict: "user_id,role" });
        }

        return new Response(JSON.stringify({ ok: true, email }), {
          headers: { "Content-Type": "application/json" },
        });
      },
    },
  },
});

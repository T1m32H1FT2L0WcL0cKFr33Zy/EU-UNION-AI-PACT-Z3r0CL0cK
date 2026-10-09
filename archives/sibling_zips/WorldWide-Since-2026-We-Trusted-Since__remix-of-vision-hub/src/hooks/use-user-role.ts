import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { AppRole } from "@/lib/onboarding";

const ROLE_PRIORITY: AppRole[] = [
  "admin",
  "management",
  "team",
  "colleague",
  "employee",
  "partner",
  "applicant",
];

/**
 * Liefert die "höchste" Rolle des eingeloggten Nutzers
 * (oder null wenn ausgeloggt). Reagiert auf Auth-Wechsel.
 */
export function useUserRole(): AppRole | null {
  const [role, setRole] = useState<AppRole | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadRole = async (userId: string | undefined) => {
      if (!userId) {
        if (!cancelled) setRole(null);
        return;
      }
      const { data, error } = await (supabase.from("user_roles") as any)
        .select("role")
        .eq("user_id", userId);
      if (cancelled) return;
      if (error || !data) {
        setRole(null);
        return;
      }
      const assigned = (data as Array<{ role: AppRole }>).map((r) => r.role);
      const top = ROLE_PRIORITY.find((r) => assigned.includes(r)) ?? null;
      setRole(top);
    };

    // Auth-Listener ZUERST registrieren, dann initiale Session lesen
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      // niemals async-await im Listener – sonst Deadlocks
      void loadRole(session?.user?.id);
    });

    void supabase.auth.getSession().then(({ data }) => {
      void loadRole(data.session?.user?.id);
    });

    return () => {
      cancelled = true;
      sub.subscription.unsubscribe();
    };
  }, []);

  return role;
}

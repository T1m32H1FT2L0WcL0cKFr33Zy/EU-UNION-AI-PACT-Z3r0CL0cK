import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import {
  computeScore,
  generateNachweisId,
  portalSubmissionSchema,
  type PortalSubmission,
} from "./portal-schema";

export const submitSovereigntyRequest = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => portalSubmissionSchema.parse(input))
  .handler(async ({ data }) => {
    const submission: PortalSubmission = data;
    const { score, status, reasons } = computeScore(submission);
    const nachweisId = generateNachweisId();

    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_PUBLISHABLE_KEY;
    if (!url || !key) throw new Error("Cloud-Backend nicht konfiguriert.");

    const supabase = createClient<Database>(url, key, {
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });

    
    const { error } = await supabase.from("sovereignty_requests").insert({
      nachweis_id: nachweisId,
      company: submission.company,
      mirror: submission.mirror,
      coherence: submission.coherence,
      science: submission.science,
      eu_compliance: submission.euCompliance,
      pipeline: submission.pipeline,
      jokling_reaction: submission.joklingReaction,
      bell_acknowledged: submission.bellAcknowledged,
      divergence_status: status,
      score,
    });

    if (error) {
      console.error("[portal] insert failed", error);
      throw new Error("Persistenz fehlgeschlagen: " + error.message);
    }

    return {
      nachweisId,
      score,
      status,
      reasons,
      timestamp: new Date().toISOString(),
    };
  });

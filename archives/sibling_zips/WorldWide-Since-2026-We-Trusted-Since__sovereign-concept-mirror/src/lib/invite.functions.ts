import { createServerFn } from "@tanstack/react-start";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { z } from "zod";

const requestInviteSchema = z.object({
  businessEmail: z.string().trim().email().max(200),
  companyName: z.string().trim().min(2).max(200),
  contactPerson: z.string().trim().min(2).max(160),
});

export const requestInvite = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "business_email" in input) {
      return input as { business_email: string; company_name: string; contact_person: string };
    }
    throw new Error("Invalid input");
  })
  .handler(async ({ data }) => {
    const parsed = requestInviteSchema.parse({
      businessEmail: data.business_email,
      companyName: data.company_name,
      contactPerson: data.contact_person,
    });

    const { data: existing, error: checkError } = await supabaseAdmin
      .from("invite_requests")
      .select("id, status")
      .eq("business_email", parsed.businessEmail)
      .maybeSingle();

    if (checkError) throw new Error("Datenbankfehler: " + checkError.message);

    if (existing && (existing.status === "approved" || existing.status === "pending_admin")) {
      throw new Error("Für diese E-Mail existiert bereits eine Anfrage.");
    }

    const inviteToken = encodeURIComponent(
      `${parsed.businessEmail}:${Date.now()}:${Math.random().toString(36).slice(2)}`
    );

    const { data: invite, error } = await supabaseAdmin
      .from("invite_requests")
      .insert({
        business_email: parsed.businessEmail,
        company_name: parsed.companyName,
        contact_person: parsed.contactPerson,
        invite_token: inviteToken,
        status: "pending_email",
      })
      .select()
      .single();

    if (error) throw new Error("Anfrage fehlgeschlagen: " + error.message);

    return {
      message: "Einladungsanfrage eingereicht. Prüfen Sie Ihr E-Mail-Postfach zur Bestätigung.",
      inviteId: invite.id,
      // In production: send verification email with token link
      verificationLink: `/verify-email?token=${invite.invite_token}`,
    };
  });

export const verifyEmail = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "token" in input) {
      return input as { token: string };
    }
    throw new Error("Invalid input");
  })
  .handler(async ({ data }) => {
    const { data: invite, error } = await supabaseAdmin
      .from("invite_requests")
      .select("*")
      .eq("invite_token", data.token)
      .single();

    if (error || !invite) throw new Error("Ungültiger Token.");

    if (invite.email_verified) {
      throw new Error("E-Mail bereits verifiziert.");
    }

    const { error: updateError } = await supabaseAdmin
      .from("invite_requests")
      .update({
        email_verified: true,
        email_verified_at: new Date().toISOString(),
        status: "pending_admin",
      })
      .eq("id", invite.id);

    if (updateError) throw new Error("Verifizierung fehlgeschlagen: " + updateError.message);

    return { message: "E-Mail erfolgreich verifiziert. Warten Sie auf Admin-Freigabe." };
  });

export const checkInviteStatus = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "email" in input) {
      return input as { email: string };
    }
    throw new Error("Invalid input");
  })
  .handler(async ({ data }) => {
    const { data: invite, error } = await supabaseAdmin
      .from("invite_requests")
      .select("status, email_verified, admin_approved")
      .eq("business_email", data.email)
      .maybeSingle();

    if (error) throw new Error("Datenbankfehler: " + error.message);

    return invite || { status: "not_found" };
  });

export const loginWithInvite = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "business_email" in input && "portal_password" in input) {
      return input as { business_email: string; portal_password: string };
    }
    throw new Error("Invalid input");
  })
  .handler(async ({ data }) => {
    const portalPassword = process.env.PORTAL_PASSWORD;
    if (!portalPassword) throw new Error("Portal-Passwort nicht konfiguriert.");
    if (data.portal_password !== portalPassword) throw new Error("Falsches Portal-Passwort.");

    const { data: invite, error } = await supabaseAdmin
      .from("invite_requests")
      .select("*")
      .eq("business_email", data.business_email)
      .single();

    if (error || !invite) throw new Error("Keine Einladung für diese E-Mail gefunden.");
    if (!invite.email_verified) throw new Error("E-Mail noch nicht verifiziert.");
    if (!invite.admin_approved) throw new Error("Admin-Freigabe ausstehend.");

    return {
      message: "Login erfolgreich",
      company: invite.company_name,
      contact: invite.contact_person,
    };
  });

// Admin functions
export const adminListInvites = createServerFn({ method: "GET" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "password" in input) {
      return input as { password: string };
    }
    throw new Error("Invalid input");
  })
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword || data.password !== adminPassword) throw new Error("Unauthorized.");

    const { data: invites, error } = await supabaseAdmin
      .from("invite_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error("Laden fehlgeschlagen: " + error.message);
    return { invites };
  });

export const adminApproveInvite = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "password" in input && "id" in input && "notes" in input) {
      return input as { password: string; id: string; notes: string };
    }
    throw new Error("Invalid input");
  })
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword || data.password !== adminPassword) throw new Error("Unauthorized.");

    const { error } = await supabaseAdmin
      .from("invite_requests")
      .update({
        admin_approved: true,
        admin_approved_at: new Date().toISOString(),
        admin_notes: data.notes,
        status: "approved",
      })
      .eq("id", data.id);

    if (error) throw new Error("Freigabe fehlgeschlagen: " + error.message);
    return { message: "Anfrage freigegeben." };
  });

export const adminRejectInvite = createServerFn({ method: "POST" })
  .validator((input: unknown) => {
    if (input && typeof input === "object" && "password" in input && "id" in input && "notes" in input) {
      return input as { password: string; id: string; notes: string };
    }
    throw new Error("Invalid input");
  })
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword || data.password !== adminPassword) throw new Error("Unauthorized.");

    const { error } = await supabaseAdmin
      .from("invite_requests")
      .update({
        admin_approved: false,
        admin_notes: data.notes,
        status: "rejected",
      })
      .eq("id", data.id);

    if (error) throw new Error("Ablehnung fehlgeschlagen: " + error.message);
    return { message: "Anfrage abgelehnt." };
  });
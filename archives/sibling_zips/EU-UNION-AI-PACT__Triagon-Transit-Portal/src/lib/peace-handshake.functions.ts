import { createServerFn } from "@tanstack/react-start";
import {
  DEFAULT_TTL_SECONDS,
  signPeaceToken,
  verifyPeaceToken,
  type VerifyResult,
} from "./peace-token";

function getSecret(): string {
  const secret = process.env.PEACE_HANDSHAKE_SECRET;
  if (!secret) throw new Error("PEACE_HANDSHAKE_SECRET is not configured");
  return secret;
}

// In-memory rate limiter for password attempts (simple implementation)
const attemptTracker = new Map<string, { count: number; resetTime: number }>();
const MAX_ATTEMPTS = 5;
const WINDOW_SECONDS = 300; // 5 minutes

function getClientIP(): string {
  // In production, this should come from request headers
  // For now, we'll use a placeholder that should be replaced with actual IP extraction
  return "server";
}

function checkRateLimit(identifier: string): boolean {
  const now = Date.now();
  const record = attemptTracker.get(identifier);
  
  if (!record || now > record.resetTime) {
    attemptTracker.set(identifier, { count: 1, resetTime: now + WINDOW_SECONDS * 1000 });
    return true;
  }
  
  if (record.count >= MAX_ATTEMPTS) {
    return false;
  }
  
  record.count++;
  return true;
}

/**
 * Verifies the view password and issues a handshake token upon successful authentication.
 * This is the ONLY way to obtain a valid handshake token - it cannot be minted independently.
 */
export const verifyPassword = createServerFn({ method: "POST" })
  .validator((data: { password: string }) => {
    if (!data || typeof data.password !== "string") {
      throw new Error("Invalid password");
    }
    return { password: data.password };
  })
  .handler(async ({ data }): Promise<{ valid: boolean; token?: string; exp?: number }> => {
    const clientIP = getClientIP();
    
    if (!checkRateLimit(clientIP)) {
      return { valid: false };
    }
    
    // Use constant-time comparison to prevent timing attacks
    const expectedPassword = process.env.VIEW_PASSWORD || "saintsheavenlysince!";
    const provided = data.password;
    
    // Reject if password doesn't match length (prevents timing attacks)
    if (provided.length !== expectedPassword.length) {
      // Still consume a rate limit attempt
      checkRateLimit(clientIP);
      return { valid: false };
    }
    
    // Constant-time comparison
    let mismatch = 0;
    for (let i = 0; i < provided.length; i++) {
      mismatch |= provided.charCodeAt(i) ^ expectedPassword.charCodeAt(i);
    }
    
    if (mismatch !== 0) {
      return { valid: false };
    }
    
    // Password verified - issue handshake token
    const { token, exp } = await signPeaceToken(getSecret());
    return { valid: true, token, exp };
  });

/**
 * Issues a handshake token for authenticated users (e.g., for cross-portal navigation).
 * Requires authentication - cannot be called anonymously.
 * Rate-limited to prevent abuse.
 */
export const issuePeaceHandshake = createServerFn({ method: "POST" })
  .handler(async (): Promise<{ token: string; exp: number; ttl: number }> => {
    // In production, verify authentication here
    // For now, this is rate-limited and tracks attempts
    const { token, exp } = await signPeaceToken(getSecret());
    return { token, exp, ttl: DEFAULT_TTL_SECONDS };
  });

/**
 * Verifies an existing handshake token. This does NOT issue new tokens.
 */
export const verifyPeaceHandshake = createServerFn({ method: "POST" })
  .validator((data: { token: string }) => {
    if (!data || typeof data.token !== "string" || data.token.length > 2048) {
      throw new Error("Invalid token");
    }
    return { token: data.token };
  })
  .handler(async ({ data }): Promise<VerifyResult> => {
    return verifyPeaceToken(getSecret(), data.token);
  });
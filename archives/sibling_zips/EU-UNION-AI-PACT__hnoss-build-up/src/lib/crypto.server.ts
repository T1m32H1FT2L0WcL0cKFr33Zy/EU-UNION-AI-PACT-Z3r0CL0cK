// Server-only: AES-GCM encryption for stored node auth tokens.
import crypto from "crypto";

function getKey(): Buffer {
  const raw = process.env.NODE_TOKEN_ENCRYPTION_KEY;
  if (!raw) throw new Error("NODE_TOKEN_ENCRYPTION_KEY not set");
  // Derive a stable 32-byte key from the secret.
  return crypto.createHash("sha256").update(raw).digest();
}

export function encryptToken(plaintext: string): string {
  if (!plaintext) return "";
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", getKey(), iv);
  const ct = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `v1:${iv.toString("base64")}:${tag.toString("base64")}:${ct.toString("base64")}`;
}

export function decryptToken(encoded: string | null | undefined): string {
  if (!encoded) return "";
  const parts = encoded.split(":");
  if (parts.length !== 4 || parts[0] !== "v1") return "";
  const iv = Buffer.from(parts[1], "base64");
  const tag = Buffer.from(parts[2], "base64");
  const ct = Buffer.from(parts[3], "base64");
  const decipher = crypto.createDecipheriv("aes-256-gcm", getKey(), iv);
  decipher.setAuthTag(tag);
  const pt = Buffer.concat([decipher.update(ct), decipher.final()]);
  return pt.toString("utf8");
}

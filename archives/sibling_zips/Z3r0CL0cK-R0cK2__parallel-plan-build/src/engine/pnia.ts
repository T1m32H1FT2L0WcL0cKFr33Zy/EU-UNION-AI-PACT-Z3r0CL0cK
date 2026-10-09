/**
 * PNIA Identity — cryptographic identity anchor.
 * Browser port of core/pnia_identity.py (SHA-384 genesis anchor, task signatures).
 * All hashing uses Web Crypto; call only from effects/handlers, never module scope.
 */

const enc = new TextEncoder();

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function digest(
  algorithm: "SHA-256" | "SHA-384" | "SHA-512",
  input: string,
): Promise<string> {
  const buf = await crypto.subtle.digest(algorithm, enc.encode(input));
  return toHex(buf);
}

export const sha256 = (s: string) => digest("SHA-256", s);
export const sha384 = (s: string) => digest("SHA-384", s);
export const sha512 = (s: string) => digest("SHA-512", s);

/** Apex resonance hash: domain-separated double SHA-512 (stand-in for SHA3-512). */
export async function resonanceHash(s: string): Promise<string> {
  return sha512("PNIA::RESONANCE::" + (await sha512(s)));
}

export interface PniaFingerprint {
  agentString: string;
  language: string;
  platform: string;
  cores: number;
  memoryGb: number | null;
  screen: string;
  timezone: string;
}

export function collectFingerprint(): PniaFingerprint {
  const nav = navigator as Navigator & { deviceMemory?: number };
  return {
    agentString: nav.userAgent,
    language: nav.language,
    platform: nav.platform ?? "unknown",
    cores: nav.hardwareConcurrency ?? 1,
    memoryGb: nav.deviceMemory ?? null,
    screen: `${window.screen.width}x${window.screen.height}@${window.devicePixelRatio}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
}

export interface PniaIdentity {
  genesisHash: string;
  fingerprint: PniaFingerprint;
  createdAt: number;
}

export async function createIdentity(): Promise<PniaIdentity> {
  const fingerprint = collectFingerprint();
  const genesisHash = await sha384(JSON.stringify(fingerprint) + "::PNIA_GENESIS");
  return { genesisHash, fingerprint, createdAt: Date.now() };
}

/** Deterministic signature for a task payload, bound to the identity anchor. */
export async function signTask(identity: PniaIdentity, payload: string): Promise<string> {
  return sha384(`${identity.genesisHash}::${payload}`);
}

export async function verifyTask(
  identity: PniaIdentity,
  payload: string,
  signature: string,
): Promise<boolean> {
  return (await signTask(identity, payload)) === signature;
}

export const shortHash = (h: string, n = 16) => (h ? `${h.slice(0, n)}…` : "—");

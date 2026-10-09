/**
 * Mesh Collapse — Merkle reduction of worker results into one master signature,
 * followed by a Zero-Cache wipe of all intermediate buffers.
 * Browser port of core/mesh_collapse.py.
 */
import { sha512 } from "./pnia";

export interface MerkleResult {
  root: string;
  levels: number;
  leaves: number;
}

export async function merkleRoot(leaves: string[]): Promise<MerkleResult> {
  if (leaves.length === 0) return { root: await sha512("EMPTY_MESH"), levels: 0, leaves: 0 };
  let level = [...leaves];
  let levels = 0;
  while (level.length > 1) {
    const next: string[] = [];
    for (let i = 0; i < level.length; i += 2) {
      const left = level[i] as string;
      const right = level[i + 1] ?? left;
      next.push(await sha512(left + right));
    }
    level = next;
    levels++;
  }
  return { root: level[0] as string, levels, leaves: leaves.length };
}

/** Overwrite string buffers with padding before releasing them (Zero-Cache policy). */
export function zeroCacheWipe(buffers: string[]): number {
  let wiped = 0;
  for (let i = 0; i < buffers.length; i++) {
    buffers[i] = "\u0000".repeat(Math.min((buffers[i] ?? "").length, 64));
    wiped++;
  }
  buffers.length = 0;
  return wiped;
}

export async function masterSignature(root: string, anchor: string): Promise<string> {
  return sha512(`${root}::${anchor}::MESH_COLLAPSE`);
}

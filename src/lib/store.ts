/**
 * Proof store — local in-memory index + best-effort Shelby blob backup.
 *
 * Each proof is stored locally AND uploaded to Shelby as a JSON blob at:
 *   /proofdrop/proofs/{proofId}
 *
 * Shelby is best-effort: if the upload or fetch fails, we fall back to local.
 */

import { uploadBlob, getBlob } from "./shelby";

export interface Proof {
  id: string;
  fileName: string;
  fileSize: number;
  hash: string;
  timestamp: string; // ISO string
  txHash?: string;   // Aptos on-chain transaction hash (if stored on-chain)
  blobUrl?: string;  // Shelby blob download URL (if uploaded)
}

// In-memory index (primary store)
const proofIndex: Map<string, Proof> = new Map();

/** Build the Shelby blob name for a proof. */
function blobName(id: string) {
  return `proofs/${id}`;
}

/** Save a new proof — stores locally, best-effort uploads to Shelby. */
export async function saveProof(
  data: Omit<Proof, "id" | "timestamp">
): Promise<Proof> {
  const proof: Proof = {
    ...data,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  };

  // Always save locally first
  proofIndex.set(proof.id, proof);

  // Best-effort: persist to Shelby
  try {
    await uploadBlob(blobName(proof.id), JSON.stringify(proof));
  } catch (err) {
    console.warn("[Shelby] upload failed (non-fatal):", err);
  }

  return proof;
}

/** Update an existing proof (e.g. add txHash after on-chain store). */
export function updateProof(id: string, patch: Partial<Proof>): Proof | undefined {
  const existing = proofIndex.get(id);
  if (!existing) return undefined;
  const updated = { ...existing, ...patch };
  proofIndex.set(id, updated);
  return updated;
}

/** Get all proofs from the local index, newest first. */
export function getAllProofs(): Proof[] {
  return Array.from(proofIndex.values()).sort(
    (a, b) =>
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/**
 * Look up a proof by its id.
 * Checks local index first, then falls back to Shelby.
 */
export async function getProofById(
  id: string
): Promise<Proof | undefined> {
  const local = proofIndex.get(id);
  if (local) return local;

  // Fallback: try Shelby
  try {
    const raw = await getBlob(blobName(id));
    if (!raw) return undefined;
    const proof: Proof = JSON.parse(raw);
    proofIndex.set(proof.id, proof);
    return proof;
  } catch {
    return undefined;
  }
}

/**
 * Verify: does the given hash match the stored proof?
 */
export async function verifyProof(
  id: string,
  hash: string
): Promise<{ verified: boolean; proof?: Proof }> {
  const proof = await getProofById(id);
  if (!proof) return { verified: false };
  return { verified: proof.hash === hash, proof };
}

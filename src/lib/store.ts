/**
 * Proof store backed by the real Shelby blob storage API.
 *
 * Each proof is stored as a JSON blob at:
 *   /proofdrop/proofs/{proofId}
 *
 * A local in-memory index is maintained for listing. On a server
 * restart the index is empty, but individual proofs can still be
 * fetched / verified by ID from Shelby.
 */

import { uploadBlob, getBlob } from "./shelby";

export interface Proof {
  id: string;
  fileName: string;
  fileSize: number;
  hash: string;
  timestamp: string; // ISO string
}

// In-memory index for listing (survives within a single server lifetime)
const proofIndex: Map<string, Proof> = new Map();

/** Build the Shelby blob name for a proof. */
function blobName(id: string) {
  return `proofs/${id}`;
}

/** Save a new proof — writes to Shelby AND the local index. */
export async function saveProof(
  data: Omit<Proof, "id" | "timestamp">
): Promise<Proof> {
  const proof: Proof = {
    ...data,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  };

  // Persist to Shelby as a JSON blob
  await uploadBlob(blobName(proof.id), JSON.stringify(proof));

  // Keep a local copy for fast listing
  proofIndex.set(proof.id, proof);

  return proof;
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

  // Fallback: fetch from Shelby
  const raw = await getBlob(blobName(id));
  if (!raw) return undefined;

  try {
    const proof: Proof = JSON.parse(raw);
    proofIndex.set(proof.id, proof); // cache locally
    return proof;
  } catch {
    return undefined;
  }
}

/**
 * Verify: does the given hash match the stored proof?
 * Fetches from Shelby if not in local cache.
 */
export async function verifyProof(
  id: string,
  hash: string
): Promise<{ verified: boolean; proof?: Proof }> {
  const proof = await getProofById(id);
  if (!proof) return { verified: false };
  return { verified: proof.hash === hash, proof };
}

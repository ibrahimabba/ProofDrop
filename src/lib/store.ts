/**
 * Mock Shelby store — keeps proofs in memory on the server.
 * In production this would talk to the real Shelby network.
 */

export interface Proof {
  id: string;
  fileName: string;
  fileSize: number;
  hash: string;
  timestamp: string; // ISO string
}

// In-memory store (resets on server restart)
const proofs: Map<string, Proof> = new Map();

/** Save a new proof and return it. */
export function saveProof(data: Omit<Proof, "id" | "timestamp">): Proof {
  const proof: Proof = {
    ...data,
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
  };
  proofs.set(proof.id, proof);
  return proof;
}

/** Get all stored proofs, newest first. */
export function getAllProofs(): Proof[] {
  return Array.from(proofs.values()).sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );
}

/** Look up a proof by its id. */
export function getProofById(id: string): Proof | undefined {
  return proofs.get(id);
}

/** Verify: does the given hash match the stored proof? */
export function verifyProof(
  id: string,
  hash: string
): { verified: boolean; proof?: Proof } {
  const proof = proofs.get(id);
  if (!proof) return { verified: false };
  return { verified: proof.hash === hash, proof };
}

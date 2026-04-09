/**
 * Aptos on-chain helpers for ProofDrop.
 *
 * Uses the @aptos-labs/ts-sdk to build transaction payloads
 * that interact with the proofdrop::proof_store module.
 */

import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";

// ── Config ────────────────────────────────────────────────────
/** The Aptos network to use. Change to Network.MAINNET for production. */
export const APTOS_NETWORK = Network.TESTNET;

/** The address the Move module is deployed to. Set after deployment. */
export const MODULE_ADDRESS =
  process.env.NEXT_PUBLIC_MODULE_ADDRESS ??
  "0x0"; // placeholder — update after `aptos move publish`

const config = new AptosConfig({ network: APTOS_NETWORK });
export const aptos = new Aptos(config);

// ── Transaction payloads ──────────────────────────────────────

/** Build the payload for store_proof entry function. */
export function buildStoreProofPayload(
  proofId: string,
  fileName: string,
  fileSize: number,
  hash: string,
) {
  return {
    function: `${MODULE_ADDRESS}::proof_store::store_proof` as `${string}::${string}::${string}`,
    functionArguments: [proofId, fileName, fileSize, hash],
  };
}

/** Build the payload for verify_proof entry function. */
export function buildVerifyProofPayload(
  ownerAddress: string,
  proofId: string,
  hash: string,
) {
  return {
    function: `${MODULE_ADDRESS}::proof_store::verify_proof` as `${string}::${string}::${string}`,
    functionArguments: [ownerAddress, proofId, hash],
  };
}

// ── View functions ────────────────────────────────────────────

/** Read a proof from on-chain state via the view function. */
export async function getProofOnChain(
  ownerAddress: string,
  proofId: string,
): Promise<{
  fileName: string;
  fileSize: number;
  hash: string;
  timestamp: number;
  owner: string;
} | null> {
  try {
    const result = await aptos.view({
      payload: {
        function: `${MODULE_ADDRESS}::proof_store::get_proof` as `${string}::${string}::${string}`,
        functionArguments: [ownerAddress, proofId],
      },
    });
    // View returns a tuple: (file_name, file_size, hash, timestamp, owner)
    const [fileName, fileSize, hash, timestamp, owner] = result as [
      string,
      string,
      string,
      string,
      string,
    ];
    return {
      fileName,
      fileSize: Number(fileSize),
      hash,
      timestamp: Number(timestamp),
      owner,
    };
  } catch {
    return null;
  }
}

/** Check if a hash matches the on-chain proof (view function, no tx needed). */
export async function verifyHashOnChain(
  ownerAddress: string,
  proofId: string,
  hash: string,
): Promise<boolean> {
  try {
    const result = await aptos.view({
      payload: {
        function: `${MODULE_ADDRESS}::proof_store::verify_hash` as `${string}::${string}::${string}`,
        functionArguments: [ownerAddress, proofId, hash],
      },
    });
    return result[0] as boolean;
  } catch {
    return false;
  }
}

/** Get proof count for an account. */
export async function getProofCount(ownerAddress: string): Promise<number> {
  try {
    const result = await aptos.view({
      payload: {
        function: `${MODULE_ADDRESS}::proof_store::get_proof_count` as `${string}::${string}::${string}`,
        functionArguments: [ownerAddress],
      },
    });
    return Number(result[0]);
  } catch {
    return 0;
  }
}

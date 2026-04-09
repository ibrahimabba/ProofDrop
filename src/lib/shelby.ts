/**
 * Shelby API client for blob storage.
 *
 * Docs:
 *   Upload — PUT  /v1/blobs/{account}/{blobName}
 *   Get    — GET  /v1/blobs/{account}/{blobName}
 */

// const SHELBY_BASE_URL = "https://api.shelbynet.shelby.xyz/shelby";
const SHELBY_BASE_URL = "http://localhost:9090"; // Localhost Shelby instance

/** Default account used for storing proofs. Override via env var if needed. */
const SHELBY_ACCOUNT = process.env.SHELBY_ACCOUNT ?? "proofdrop";

/**
 * Upload a blob to Shelby.
 * @param blobName  — the name/path of the blob (can contain `/`)
 * @param data      — raw body (string or Buffer)
 * @returns true on success (204), throws on failure
 */
export async function uploadBlob(
  blobName: string,
  data: string | Buffer
): Promise<boolean> {
  const url = `${SHELBY_BASE_URL}/v1/blobs/${SHELBY_ACCOUNT}/${blobName}`;
  const body =
    typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);

  const res = await fetch(url, {
    method: "PUT",
    headers: {
      "Content-Length": String(body.byteLength),
    },
    body,
  });

  if (res.status === 204 || res.ok) {
    return true;
  }

  const text = await res.text().catch(() => "");
  throw new Error(
    `Shelby uploadBlob failed (${res.status}): ${text || res.statusText}`
  );
}

/**
 * Retrieve a blob from Shelby.
 * @param blobName — the name/path of the blob
 * @returns the blob contents as a string, or null if not found (404)
 */
export async function getBlob(blobName: string): Promise<string | null> {
  const url = `${SHELBY_BASE_URL}/v1/blobs/${SHELBY_ACCOUNT}/${blobName}`;

  const res = await fetch(url, { method: "GET" });

  if (res.status === 404) return null;

  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(
      `Shelby getBlob failed (${res.status}): ${text || res.statusText}`
    );
  }

  return res.text();
}

"use client";

import { useState } from "react";
import { generateFileHash } from "@/lib/hash";

type VerifyResult =
  | null
  | { verified: true; proof: { fileName: string; timestamp: string } }
  | { verified: false };

export default function VerifySection() {
  const [proofId, setProofId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<VerifyResult>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    if (!proofId.trim() || !file) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const hash = await generateFileHash(file);

      const res = await fetch("/api/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: proofId.trim(), hash }),
      });

      if (!res.ok) throw new Error("Verification request failed");

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      {/* Proof ID input */}
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          Proof ID
        </label>
        <input
          type="text"
          value={proofId}
          onChange={(e) => setProofId(e.target.value)}
          placeholder="Paste the proof ID here…"
          className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-4 py-2.5 text-sm text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* File picker */}
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
          File to verify
        </label>
        <input
          type="file"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-zinc-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 dark:file:bg-blue-950 dark:file:text-blue-300"
        />
      </div>

      {/* Verify button */}
      <button
        onClick={handleVerify}
        disabled={!proofId.trim() || !file || loading}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {loading ? "Verifying…" : "Verify Proof"}
      </button>

      {/* Result */}
      {result && (
        <div
          className={`rounded-xl border p-4 text-sm ${
            result.verified
              ? "border-green-300 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-300"
              : "border-red-300 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300"
          }`}
        >
          {result.verified ? (
            <>
              <p className="font-semibold">✅ Verified!</p>
              <p className="mt-1 text-xs">
                This file matches proof for{" "}
                <strong>{result.proof.fileName}</strong>, stored on{" "}
                {new Date(result.proof.timestamp).toLocaleString()}.
              </p>
            </>
          ) : (
            <>
              <p className="font-semibold">❌ Verification failed</p>
              <p className="mt-1 text-xs">
                The file hash does not match the stored proof, or the proof ID was not found.
              </p>
            </>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-300">
          ❌ {error}
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { generateFileHash } from "@/lib/hash";
import { buildStoreProofPayload } from "@/lib/aptos";

interface Props {
  onProofCreated: () => void;
}

type Status = "idle" | "hashing" | "storing" | "on-chain" | "done" | "error";

export default function FileUploader({ onProofCreated }: Props) {
  const { connected, signAndSubmitTransaction } = useWallet();
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [proofId, setProofId] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [uploadingFile, setUploadingFile] = useState(false);
  const [storeOnChain, setStoreOnChain] = useState(false);
  const [uploadToShelby, setUploadToShelby] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const reset = () => {
    setFile(null);
    setHash(null);
    setStatus("idle");
    setProofId(null);
    setTxHash(null);
    setBlobUrl(null);
    setUploadingFile(false);
    setError(null);
  };

  const handleFile = useCallback(
    async (f: File) => {
      reset();
      setFile(f);
      setStatus("hashing");
      setError(null);

      try {
        const h = await generateFileHash(f);
        setHash(h);

        // Store locally first
        setStatus("storing");
        const res = await fetch("/api/proofs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fileName: f.name, fileSize: f.size, hash: h }),
        });

        if (!res.ok) throw new Error("Failed to store proof");

        const proof = await res.json();
        setProofId(proof.id);

        // Upload file content to Shelby if enabled
        if (uploadToShelby) {
          setUploadingFile(true);
          try {
            const formData = new FormData();
            formData.append("file", f);
            formData.append("proofId", proof.id);

            const uploadRes = await fetch("/api/upload", {
              method: "POST",
              body: formData,
            });

            if (uploadRes.ok) {
              const uploadData = await uploadRes.json();
              setBlobUrl(uploadData.blobUrl);
            }
          } catch (uploadErr) {
            console.warn("File upload to Shelby failed (non-fatal):", uploadErr);
          } finally {
            setUploadingFile(false);
          }
        }

        // If wallet connected and user wants on-chain storage
        if (connected && storeOnChain) {
          setStatus("on-chain");
          const payload = buildStoreProofPayload(proof.id, f.name, f.size, h);
          const response = await signAndSubmitTransaction({ data: payload });
          setTxHash(response.hash);

          // Update proof with tx hash
          await fetch("/api/proofs", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: proof.id, txHash: response.hash }),
          });
        }

        setStatus("done");
        onProofCreated();
      } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  },
  [onProofCreated, connected, storeOnChain, uploadToShelby, signAndSubmitTransaction]
);  const statusLabel: Record<Status, string> = {
    idle: "",
    hashing: "⏳ Generating SHA-256 hash…",
    storing: uploadingFile
      ? "📦 Storing proof + uploading file to Shelby…"
      : "📦 Storing proof locally…",
    "on-chain": "🔗 Submitting to Aptos blockchain…",
    done: txHash ? "✅ Proof stored on-chain!" : "✅ Proof stored locally!",
    error: `❌ ${error}`,
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      {/* Upload options */}
      <div className="mb-4 space-y-3">
        {/* Shelby file upload toggle */}
        <div className="p-3 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={uploadToShelby}
              onChange={(e) => setUploadToShelby(e.target.checked)}
              className="w-4 h-4 rounded border-green-300 text-green-600 focus:ring-green-500"
            />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              📦 Upload file to Shelby (get shareable download link)
            </span>
          </label>
          <p className="text-xs text-green-600 dark:text-green-400 mt-1 ml-6">
            File will be stored on Shelby network & accessible via URL
          </p>
        </div>

        {/* On-chain toggle */}
        {connected && (
          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={storeOnChain}
                onChange={(e) => setStoreOnChain(e.target.checked)}
                className="w-4 h-4 rounded border-blue-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                🔗 Store proof on-chain (Aptos blockchain)
              </span>
            </label>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-1 ml-6">
              Immutable & verifiable by anyone
            </p>
          </div>
        )}
      </div>

      {/* Drop zone */}
      <label
        className={`flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-2xl cursor-pointer transition-colors ${
          dragOver
            ? "border-blue-500 bg-blue-50 dark:bg-blue-950"
            : "border-zinc-300 dark:border-zinc-700 hover:border-zinc-400 dark:hover:border-zinc-500 bg-zinc-50 dark:bg-zinc-900"
        }`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const f = e.dataTransfer.files[0];
          if (f) handleFile(f);
        }}
      >
        <svg
          className="w-10 h-10 mb-3 text-zinc-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M12 16V4m0 0L8 8m4-4l4 4M4 20h16"
          />
        </svg>
        <span className="text-sm text-zinc-500 dark:text-zinc-400">
          Drag & drop a file here, or <span className="text-blue-600 dark:text-blue-400 font-medium">browse</span>
        </span>
        <input
          type="file"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
          }}
        />
      </label>

      {/* Status + result */}
      {status !== "idle" && (
        <div className="mt-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-5 space-y-3">
          <p className="text-sm font-medium">{statusLabel[status]}</p>

          {file && (
            <div className="text-xs text-zinc-500 space-y-1">
              <p>
                <span className="font-semibold text-zinc-700 dark:text-zinc-300">File:</span>{" "}
                {file.name} ({(file.size / 1024).toFixed(1)} KB)
              </p>
            </div>
          )}

          {hash && (
            <div className="text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">SHA-256:</span>
              <code className="block mt-1 p-2 bg-zinc-100 dark:bg-zinc-900 rounded-lg break-all font-mono text-zinc-600 dark:text-zinc-400">
                {hash}
              </code>
            </div>
          )}

          {proofId && (
            <div className="text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">Proof ID:</span>
              <code className="block mt-1 p-2 bg-green-50 dark:bg-green-950 rounded-lg break-all font-mono text-green-700 dark:text-green-400">
                {proofId}
              </code>
            </div>
          )}

          {txHash && (
            <div className="text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">🔗 On-chain TX:</span>
              <a
                href={`https://explorer.aptoslabs.com/txn/${txHash}?network=testnet`}
                target="_blank"
                rel="noopener noreferrer"
                className="block mt-1 p-2 bg-purple-50 dark:bg-purple-950 rounded-lg break-all font-mono text-purple-700 dark:text-purple-400 hover:underline"
              >
                {txHash}
              </a>
            </div>
          )}

          {blobUrl && (
            <div className="text-xs">
              <span className="font-semibold text-zinc-700 dark:text-zinc-300">📦 Download URL:</span>
              <div className="mt-1 p-2 bg-green-50 dark:bg-green-950 rounded-lg">
                <div className="flex items-center gap-2">
                  <a
                    href={blobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 font-mono text-[11px] text-green-700 dark:text-green-400 hover:underline break-all"
                  >
                    {blobUrl}
                  </a>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(blobUrl);
                      alert("Blob URL copied to clipboard!");
                    }}
                    className="flex-shrink-0 px-2 py-1 bg-green-600 text-white text-[10px] font-semibold rounded hover:bg-green-700 transition-colors"
                    title="Copy URL"
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
          )}

          {status === "done" && (
            <button
              onClick={reset}
              className="mt-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
            >
              Upload another file
            </button>
          )}
        </div>
      )}
    </div>
  );
}

"use client";

import { useCallback, useState } from "react";
import { generateFileHash } from "@/lib/hash";

interface Props {
  onProofCreated: () => void;
}

type Status = "idle" | "hashing" | "storing" | "done" | "error";

export default function FileUploader({ onProofCreated }: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [hash, setHash] = useState<string | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [proofId, setProofId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  const reset = () => {
    setFile(null);
    setHash(null);
    setStatus("idle");
    setProofId(null);
    setError(null);
  };

  const handleFile = useCallback(async (f: File) => {
    reset();
    setFile(f);
    setStatus("hashing");
    setError(null);

    try {
      const h = await generateFileHash(f);
      setHash(h);
      setStatus("storing");

      const res = await fetch("/api/proofs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: f.name, fileSize: f.size, hash: h }),
      });

      if (!res.ok) throw new Error("Failed to store proof");

      const proof = await res.json();
      setProofId(proof.id);
      setStatus("done");
      onProofCreated();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setStatus("error");
    }
  }, [onProofCreated]);

  const statusLabel: Record<Status, string> = {
    idle: "",
    hashing: "⏳ Generating SHA-256 hash…",
    storing: "📦 Storing proof on mock Shelby…",
    done: "✅ Proof stored successfully!",
    error: `❌ ${error}`,
  };

  return (
    <div className="w-full max-w-xl mx-auto">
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

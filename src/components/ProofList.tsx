"use client";

interface Proof {
  id: string;
  fileName: string;
  fileSize: number;
  hash: string;
  timestamp: string;
}

interface Props {
  proofs: Proof[];
  loading: boolean;
}

export default function ProofList({ proofs, loading }: Props) {
  if (loading) {
    return (
      <div className="text-center text-sm text-zinc-400 py-8">
        Loading proofs…
      </div>
    );
  }

  if (proofs.length === 0) {
    return (
      <div className="text-center text-sm text-zinc-400 py-8">
        No proofs stored yet. Upload a file to get started.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {proofs.map((p) => (
        <div
          key={p.id}
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-2"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[60%]">
              {p.fileName}
            </h3>
            <span className="text-xs text-zinc-400">
              {new Date(p.timestamp).toLocaleString()}
            </span>
          </div>
          <div className="text-xs text-zinc-500 space-y-1">
            <p>
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Size:</span>{" "}
              {(p.fileSize / 1024).toFixed(1)} KB
            </p>
            <p>
              <span className="font-medium text-zinc-600 dark:text-zinc-400">ID:</span>{" "}
              <code className="font-mono text-zinc-500">{p.id}</code>
            </p>
            <p>
              <span className="font-medium text-zinc-600 dark:text-zinc-400">Hash:</span>
            </p>
            <code className="block p-2 bg-zinc-100 dark:bg-zinc-900 rounded-lg break-all font-mono text-[11px] text-zinc-500">
              {p.hash}
            </code>
          </div>
        </div>
      ))}
    </div>
  );
}

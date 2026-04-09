"use client";

interface Proof {
  id: string;
  fileName: string;
  fileSize: number;
  hash: string;
  timestamp: string;
  txHash?: string;
  blobUrl?: string;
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
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[60%]">
                {p.fileName}
              </h3>
              {p.txHash && (
                <span className="text-xs bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-400 px-2 py-0.5 rounded-full font-medium">
                  🔗 On-chain
                </span>
              )}
            </div>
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
            {p.txHash && (
              <p className="mt-2">
                <span className="font-medium text-zinc-600 dark:text-zinc-400">On-chain TX:</span>
                <a
                  href={`https://explorer.aptoslabs.com/txn/${p.txHash}?network=testnet`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-1 text-[11px] text-purple-600 dark:text-purple-400 hover:underline font-mono break-all"
                >
                  {p.txHash}
                </a>
              </p>
            )}
            {p.blobUrl && (
              <div className="mt-2">
                <span className="font-medium text-zinc-600 dark:text-zinc-400">Download:</span>
                <div className="flex gap-2 mt-1">
                  <a
                    href={p.blobUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors text-center"
                  >
                    📥 Download File
                  </a>
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(p.blobUrl!);
                      alert("Download URL copied!");
                    }}
                    className="px-3 py-1.5 bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300 text-xs font-semibold rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-600 transition-colors"
                    title="Copy URL"
                  >
                    📋 Copy URL
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

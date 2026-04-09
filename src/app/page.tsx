"use client";

import { useCallback, useEffect, useState } from "react";
import FileUploader from "@/components/FileUploader";
import ProofList from "@/components/ProofList";
import VerifySection from "@/components/VerifySection";
import WalletConnect from "@/components/WalletConnect";

interface Proof {
  id: string;
  fileName: string;
  fileSize: number;
  hash: string;
  timestamp: string;
  txHash?: string;
  blobUrl?: string;
}

type Tab = "upload" | "proofs" | "verify";

export default function Home() {
  const [tab, setTab] = useState<Tab>("upload");
  const [proofs, setProofs] = useState<Proof[]>([]);
  const [loadingProofs, setLoadingProofs] = useState(false);

  const fetchProofs = useCallback(async () => {
    setLoadingProofs(true);
    try {
      const res = await fetch("/api/proofs");
      const data = await res.json();
      setProofs(data);
    } catch {
      // silently fail
    } finally {
      setLoadingProofs(false);
    }
  }, []);

  useEffect(() => {
    fetchProofs();
  }, [fetchProofs]);

  const tabs: { key: Tab; label: string; icon: string }[] = [
    { key: "upload", label: "Upload & Hash", icon: "📄" },
    { key: "proofs", label: "Stored Proofs", icon: "📦" },
    { key: "verify", label: "Verify", icon: "🔍" },
  ];

  return (
    <div className="flex flex-col flex-1 items-center bg-zinc-50 dark:bg-black font-sans">
      {/* Header */}
      <header className="w-full border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-3xl mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center text-white text-lg font-bold">
              P
            </div>
            <div>
              <h1 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                ProofDrop
              </h1>
              <p className="text-xs text-zinc-500">
                Upload · Hash · Store · Verify
              </p>
            </div>
          </div>
          <WalletConnect />
        </div>
      </header>

      {/* Tab bar */}
      <div className="w-full bg-white dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-3xl mx-auto px-6 flex gap-1">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => {
                setTab(t.key);
                if (t.key === "proofs") fetchProofs();
              }}
              className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 ${
                tab === t.key
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
              }`}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="w-full max-w-3xl mx-auto px-6 py-10 flex-1">
        {tab === "upload" && (
          <div>
            <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              Upload a File
            </h2>
            <p className="text-sm text-zinc-500 mb-6">
              Drop any file to generate its SHA-256 hash and store the proof locally or on-chain (wallet required).
            </p>
            <FileUploader
              onProofCreated={() => {
                fetchProofs();
              }}
            />
          </div>
        )}

        {tab === "proofs" && (
          <div>
            <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              Stored Proofs
            </h2>
            <p className="text-sm text-zinc-500 mb-6">
              All proofs stored locally. On-chain proofs (with 🔗) are immutable on Aptos blockchain.
            </p>
            <ProofList proofs={proofs} loading={loadingProofs} />
          </div>
        )}

        {tab === "verify" && (
          <div>
            <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-200 mb-1">
              Verify a Proof
            </h2>
            <p className="text-sm text-zinc-500 mb-6">
              Re-upload a file and enter its proof ID to verify the hash matches.
            </p>
            <VerifySection />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="w-full border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950">
        <div className="max-w-3xl mx-auto px-6 py-4 text-center text-xs text-zinc-400">
          ProofDrop — File integrity proofs powered by Aptos blockchain
        </div>
      </footer>
    </div>
  );
}

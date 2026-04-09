"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { useState } from "react";

export default function WalletConnect() {
  const { connect, disconnect, account, connected, wallets } = useWallet();
  const [showMenu, setShowMenu] = useState(false);

  if (connected && account) {
    const addr = account.address.toString();
    const short = `${addr.slice(0, 6)}…${addr.slice(-4)}`;

    return (
      <div className="relative">
        <button
          onClick={() => setShowMenu(!showMenu)}
          className="flex items-center gap-2 rounded-lg bg-green-50 dark:bg-green-950 border border-green-200 dark:border-green-800 px-3 py-2 text-xs font-medium text-green-700 dark:text-green-300 transition-colors hover:bg-green-100 dark:hover:bg-green-900"
        >
          <span className="w-2 h-2 rounded-full bg-green-500" />
          {short}
        </button>

        {showMenu && (
          <div className="absolute right-0 mt-2 w-48 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-lg z-50">
            <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
              <p className="text-xs text-zinc-400">Connected</p>
              <p className="text-xs font-mono text-zinc-600 dark:text-zinc-300 break-all mt-1">
                {addr}
              </p>
            </div>
            <button
              onClick={() => {
                disconnect();
                setShowMenu(false);
              }}
              className="w-full px-3 py-2.5 text-left text-xs font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-950 rounded-b-lg transition-colors"
            >
              Disconnect
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setShowMenu(!showMenu)}
        className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
      >
        Connect Wallet
      </button>

      {showMenu && (
        <div className="absolute right-0 mt-2 w-56 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 shadow-lg z-50">
          <p className="px-3 py-2 text-xs text-zinc-400 border-b border-zinc-100 dark:border-zinc-800">
            Select a wallet
          </p>
          {wallets && wallets.length > 0 ? (
            wallets.map((w, idx) => {
              const name = (w as unknown as { name?: string }).name ?? "";
              const icon = (w as unknown as { icon?: string }).icon ?? "";
              return (
                <button
                  key={name || idx}
                  onClick={() => {
                    connect(name);
                    setShowMenu(false);
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2.5 text-xs font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  {icon && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={icon}
                      alt={name}
                      className="w-5 h-5 rounded"
                    />
                  )}
                  {name || "Wallet"}
                </button>
              );
            })
          ) : (
            <div className="px-3 py-4 text-xs text-zinc-400 text-center">
              <p>No wallets detected.</p>
              <a
                href="https://petra.app"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-500 hover:underline mt-1 block"
              >
                Install Petra Wallet →
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

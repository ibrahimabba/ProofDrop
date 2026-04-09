"use client";

import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { APTOS_NETWORK } from "@/lib/aptos";
import { PropsWithChildren } from "react";

export default function WalletProvider({ children }: PropsWithChildren) {
  return (
    <AptosWalletAdapterProvider
      autoConnect={true}
      dappConfig={{
        network: APTOS_NETWORK,
        aptosApiKeys: {},
      }}
      onError={(error) => {
        console.warn("[Wallet]", error);
      }}
    >
      {children}
    </AptosWalletAdapterProvider>
  );
}

# ProofDrop

**File integrity proofs powered by Aptos blockchain** — upload any file, generate its SHA-256 hash, store the proof locally or immutably on-chain, and verify it later.

## What It Does

| Step | Description |
|------|-------------|
| 📄 **Upload** | Drag-and-drop or browse to select any file. |
| 🔒 **Hash** | A SHA-256 hash is generated client-side using the Web Crypto API. |
| 📦 **Store** | Store locally, upload to Shelby (get shareable download link), or on-chain (Aptos blockchain). |
| 🔗 **Share** | Get a copyable blob URL to download the file from Shelby network. |
| 🔍 **Verify** | Re-upload the same file and enter its Proof ID to verify the hash matches. |

## Tech Stack

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS 4**
- **Aptos Blockchain** — on-chain proof storage with Move smart contract
- **Aptos Wallet Adapter** — connect Petra & other wallets
- Web Crypto API for SHA-256 hashing

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main UI — tabs for Upload, Proofs, Verify
│   ├── layout.tsx            # Root layout with WalletProvider
│   ├── globals.css           # Tailwind + global styles
│   └── api/
│       ├── proofs/route.ts   # GET all proofs / POST new / PATCH update
│       └── verify/route.ts   # POST verify a hash against a stored proof
├── components/
│   ├── FileUploader.tsx      # Drag-and-drop upload + hash + store flow
│   ├── ProofList.tsx         # Displays all stored proofs (on-chain badge)
│   ├── VerifySection.tsx     # Re-upload + proof ID verification form
│   └── WalletConnect.tsx     # Aptos wallet connect/disconnect button
├── context/
│   └── WalletProvider.tsx    # Aptos wallet adapter provider
└── lib/
    ├── hash.ts               # SHA-256 file hashing utility
    ├── aptos.ts              # Aptos client (build tx payloads, view functions)
    ├── shelby.ts             # (Optional) Shelby blob storage API client
    └── store.ts              # Proof storage layer (local + optional Shelby)

contract/
├── Move.toml                 # Move package config
└── sources/
    └── ProofDrop.move        # On-chain proof storage smart contract
```

## Getting Started

```bash
# Install dependencies
npm install

# (Optional) Deploy the Move smart contract
cd contract
aptos move compile
aptos move publish --named-addresses proofdrop=YOUR_ADDRESS

# Set the module address in .env.local
echo "NEXT_PUBLIC_MODULE_ADDRESS=YOUR_DEPLOYED_ADDRESS" > .env.local

# Start the dev server
cd ..
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

### Local Storage (Default)
1. **Upload a file** — computes SHA-256 hash in browser
2. **Store locally** — saved on the Next.js server (in-memory)
3. **View proofs** — lists all proofs in the "Stored Proofs" tab
4. **Verify** — re-upload the file + proof ID to verify the hash matches

### On-Chain Storage (Wallet Required)
1. **Connect wallet** — click "Connect Wallet" → select Petra or another Aptos wallet
2. **Enable on-chain** — toggle "🔗 Store proof on-chain" before uploading
3. **Submit transaction** — proof is stored immutably in the Aptos blockchain
4. **View on explorer** — click the transaction hash to see it on Aptos Explorer
5. **Verify on-chain** — anyone can verify the proof exists on-chain forever

## Move Smart Contract

The `proofdrop::proof_store` module stores proofs on Aptos with these functions:

### Entry Functions (Require Transaction)
- **`store_proof`** — store a proof on-chain (emits `ProofCreated` event)
- **`verify_proof`** — verify a hash matches a stored proof (emits `ProofVerified` event)

### View Functions (Read-Only)
- **`get_proof`** — fetch a proof by owner + proof ID
- **`verify_hash`** — check if a hash matches a stored proof (returns `bool`)
- **`get_proof_count`** — get total proofs stored by an account

## Aptos Integration

### Testnet
- **Network**: Aptos Testnet
- **Explorer**: https://explorer.aptoslabs.com/?network=testnet
- **Faucet**: https://aptoslabs.com/testnet-faucet

### Deployment
```bash
cd contract
aptos init --network testnet
aptos move compile
aptos move publish --named-addresses proofdrop=$(aptos config show-profiles --profile default | grep 'account' | awk '{print $2}')
```

Copy the deployed module address and set it in `.env.local`:
```
NEXT_PUBLIC_MODULE_ADDRESS=0x...
```

## License

MIT

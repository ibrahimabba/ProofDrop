# ProofDrop

**File integrity proofs powered by Shelby** — upload any file, generate its SHA-256 hash, store the proof as a blob on the [Shelby network](https://docs.shelby.xyz), and verify it later.

## What It Does

| Step | Description |
|------|-------------|
| 📄 **Upload** | Drag-and-drop or browse to select any file. |
| 🔒 **Hash** | A SHA-256 hash is generated client-side using the Web Crypto API. |
| 📦 **Store** | The proof (hash + metadata) is uploaded as a JSON blob to the Shelby blob storage API. |
| 🔍 **Verify** | Re-upload the same file and enter its Proof ID to verify the hash matches the one stored on Shelby. |

## Tech Stack

- **Next.js 16** (App Router)
- **React 19**
- **TypeScript**
- **Tailwind CSS 4**
- **Shelby Blob Storage API** (`api.shelbynet.shelby.xyz`)
- Web Crypto API for SHA-256 hashing

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main UI — tabs for Upload, Proofs, Verify
│   ├── layout.tsx            # Root layout
│   ├── globals.css           # Tailwind + global styles
│   └── api/
│       ├── proofs/route.ts   # GET all proofs / POST new proof
│       └── verify/route.ts   # POST verify a hash against a stored proof
├── components/
│   ├── FileUploader.tsx      # Drag-and-drop upload + hash + store flow
│   ├── ProofList.tsx         # Displays all stored proofs
│   └── VerifySection.tsx     # Re-upload + proof ID verification form
└── lib/
    ├── hash.ts               # SHA-256 file hashing utility
    ├── shelby.ts             # Shelby API client (uploadBlob / getBlob)
    └── store.ts              # Proof storage layer backed by Shelby
```

## Getting Started

```bash
# Install dependencies
npm install

# (Optional) Set a custom Shelby account name
export SHELBY_ACCOUNT=proofdrop

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## How It Works

1. **Upload a file** — the app reads the file in the browser and computes a SHA-256 hash (nothing leaves the browser at this step).
2. **Store the proof** — the hash and file metadata are sent to `/api/proofs`, which uploads a JSON blob to Shelby via `PUT /v1/blobs/{account}/proofs/{id}`.
3. **View proofs** — the "Stored Proofs" tab lists all proofs from a local index (resets on server restart, but blobs persist on Shelby).
4. **Verify** — on the "Verify" tab, paste a Proof ID and re-upload the original file. The server fetches the proof from Shelby via `GET /v1/blobs/{account}/proofs/{id}` and compares hashes.

## Shelby API Endpoints Used

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `PUT`  | `/v1/blobs/{account}/{blobName}` | Upload proof blob |
| `GET`  | `/v1/blobs/{account}/{blobName}` | Retrieve proof blob for verification |

> Base URL: `https://api.shelbynet.shelby.xyz/shelby`

## License

MIT

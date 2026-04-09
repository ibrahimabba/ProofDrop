import { NextRequest, NextResponse } from "next/server";
import { uploadBlob } from "@/lib/shelby";
import { updateProof } from "@/lib/store";

// const SHELBY_BASE_URL = "https://api.shelbynet.shelby.xyz/shelby";
const SHELBY_BASE_URL = "http://localhost:9090"; // Localhost Shelby instance
const SHELBY_ACCOUNT = process.env.SHELBY_ACCOUNT ?? "proofdrop";

/** POST /api/upload — upload file content to Shelby and return blob URL */
export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const proofId = formData.get("proofId") as string;

    if (!file || !proofId) {
      return NextResponse.json(
        { error: "file and proofId are required" },
        { status: 400 }
      );
    }

    // Read file content
    const buffer = await file.arrayBuffer();
    const uint8Array = new Uint8Array(buffer);

    // Upload to Shelby with safe filename
    const safeName = encodeURIComponent(file.name);
    const blobName = `files/${proofId}/${safeName}`;
    
    await uploadBlob(blobName, Buffer.from(uint8Array));

    // Generate download URL
    const blobUrl = `${SHELBY_BASE_URL}/v1/blobs/${SHELBY_ACCOUNT}/${blobName}`;

    // Update proof with blob URL
    updateProof(proofId, { blobUrl });

    return NextResponse.json({ blobUrl, blobName }, { status: 200 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

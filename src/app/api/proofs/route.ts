import { NextRequest, NextResponse } from "next/server";
import { saveProof, getAllProofs, updateProof } from "@/lib/store";

/** POST /api/proofs — create a new proof */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fileName, fileSize, hash } = body;

    if (!fileName || !fileSize || !hash) {
      return NextResponse.json(
        { error: "fileName, fileSize, and hash are required" },
        { status: 400 }
      );
    }

    const proof = await saveProof({ fileName, fileSize, hash });
    return NextResponse.json(proof, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

/** PATCH /api/proofs — update a proof (e.g. add txHash) */
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, txHash } = body;

    if (!id) {
      return NextResponse.json({ error: "id is required" }, { status: 400 });
    }

    const updated = updateProof(id, { txHash });
    if (!updated) {
      return NextResponse.json({ error: "Proof not found" }, { status: 404 });
    }

    return NextResponse.json(updated);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

/** GET /api/proofs — list all stored proofs */
export async function GET() {
  const proofs = getAllProofs();
  return NextResponse.json(proofs);
}

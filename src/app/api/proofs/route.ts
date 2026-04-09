import { NextRequest, NextResponse } from "next/server";
import { saveProof, getAllProofs } from "@/lib/store";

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

/** GET /api/proofs — list all stored proofs */
export async function GET() {
  const proofs = getAllProofs();
  return NextResponse.json(proofs);
}

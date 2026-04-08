import { NextRequest, NextResponse } from "next/server";
import { verifyProof } from "@/lib/store";

/** POST /api/verify — verify a hash against a stored proof */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, hash } = body;

    if (!id || !hash) {
      return NextResponse.json(
        { error: "id and hash are required" },
        { status: 400 }
      );
    }

    const result = verifyProof(id, hash);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 }
    );
  }
}

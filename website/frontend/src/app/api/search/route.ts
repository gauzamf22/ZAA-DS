import { NextRequest, NextResponse } from "next/server";
import { searchLocalKnowledge } from "@/lib/knowledge";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q") || "";
  const topK = Math.min(Number(req.nextUrl.searchParams.get("limit") || "10"), 20);
  const results = searchLocalKnowledge(q, topK);
  return NextResponse.json({ query: q, results });
}

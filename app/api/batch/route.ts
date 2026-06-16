import { NextResponse } from "next/server";

// Phase 1: empty shell. Returns mock array only — no batch/AI logic.
export async function POST() {
  return NextResponse.json({
    status: "ok",
    message: "batch endpoint stub",
    results: [],
  });
}

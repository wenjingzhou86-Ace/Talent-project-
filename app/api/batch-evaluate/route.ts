import { NextResponse } from "next/server";
import { scorePerformance, scorePotential } from "../../../lib/scorer";
import { mapToBox } from "../../../lib/mapper";

// Thin batch orchestration over CORE ENGINE v1. Same per-employee logic as
// /api/evaluate, applied across an array. No engine changes, no new layers.

type Input = {
  employeeId?: unknown;
  achievementRatio?: unknown;
  yearsToReady?: unknown;
};

function evaluateOne(item: Input) {
  const { employeeId, achievementRatio, yearsToReady } = item;

  if (
    typeof employeeId !== "string" ||
    typeof achievementRatio !== "number" ||
    typeof yearsToReady !== "number"
  ) {
    throw new Error(
      "each item needs employeeId (string), achievementRatio (number), yearsToReady (number)"
    );
  }

  const performance = scorePerformance(achievementRatio);
  const potential = scorePotential(yearsToReady);
  const box = mapToBox(performance.score, potential.score);

  return {
    employeeId,
    performanceScore: performance.score,
    potentialScore: potential.score,
    box: box.box,
    nameCn: box.nameCn,
    nameEn: box.nameEn,
  };
}

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  if (!Array.isArray(body)) {
    return NextResponse.json(
      { error: "request body must be a JSON array of employees" },
      { status: 400 }
    );
  }

  try {
    const results = body.map(evaluateOne);
    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "batch evaluation failed" },
      { status: 400 }
    );
  }
}

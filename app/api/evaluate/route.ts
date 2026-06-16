import { NextResponse } from "next/server";
import { scorePerformance, scorePotential } from "../../../lib/scorer";
import { mapToBox } from "../../../lib/mapper";

// Thin wrapper over CORE ENGINE v1. No logic here — calls the engine and
// flattens its output to the required response shape. Deterministic.
export async function POST(request: Request) {
  let body: {
    employeeId?: unknown;
    achievementRatio?: unknown;
    yearsToReady?: unknown;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid JSON body" }, { status: 400 });
  }

  const { employeeId, achievementRatio, yearsToReady } = body;

  if (
    typeof employeeId !== "string" ||
    typeof achievementRatio !== "number" ||
    typeof yearsToReady !== "number"
  ) {
    return NextResponse.json(
      {
        error:
          "employeeId (string), achievementRatio (number), yearsToReady (number) are required",
      },
      { status: 400 }
    );
  }

  try {
    const performance = scorePerformance(achievementRatio);
    const potential = scorePotential(yearsToReady);
    const box = mapToBox(performance.score, potential.score);

    return NextResponse.json({
      employeeId,
      performanceScore: performance.score,
      potentialScore: potential.score,
      box: box.box,
      nameCn: box.nameCn,
      nameEn: box.nameEn,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "evaluation failed" },
      { status: 500 }
    );
  }
}

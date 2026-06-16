// lib/scorer.ts
// Config-driven scoring. Reads bands via the shared config getter — no
// thresholds here, no direct filesystem access.

import { getFramework } from "./framework";
import type { PerformanceResult, PotentialResult, ScoreBand } from "./types";

// [min, max): min inclusive, max exclusive, null = unbounded.
function resolve(value: number, bands: ScoreBand[], axis: string) {
  for (const band of bands) {
    const aboveMin = band.min === null || value >= band.min;
    const belowMax = band.max === null || value < band.max;
    if (aboveMin && belowMax) return { score: band.score, label: band.label };
  }
  throw new Error(`No ${axis} band matched value ${value}`);
}

export function scorePerformance(achievementRatio: number): PerformanceResult {
  if (!Number.isFinite(achievementRatio)) {
    throw new Error("achievementRatio must be a finite number");
  }
  return resolve(
    achievementRatio,
    getFramework().performance.bands,
    "performance"
  );
}

export function scorePotential(yearsToReady: number): PotentialResult {
  if (!Number.isFinite(yearsToReady) || yearsToReady < 0) {
    throw new Error("yearsToReady must be a non-negative finite number");
  }
  return resolve(yearsToReady, getFramework().potential.bands, "potential");
}

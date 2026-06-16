// lib/mapper.ts
// Config-driven 9-box mapping. Reads level bands + box names via the shared
// config getter — no box names or thresholds here, no direct filesystem access.

import { getFramework } from "./framework";
import type { BoxResult } from "./types";

// Collapse a 1..5 score onto a 1..3 grid level using config level_bands.
function toLevel(score: number): number {
  for (const band of getFramework().nine_box.level_bands) {
    if (band.scores.includes(score)) return band.level;
  }
  throw new Error(`No grid level matched score ${score}`);
}

export function mapToBox(
  performanceScore: number,
  potentialScore: number
): BoxResult {
  const performanceLevel = toLevel(performanceScore);
  const potentialLevel = toLevel(potentialScore);

  const box = (performanceLevel - 1) * 3 + potentialLevel;

  const meta = getFramework().nine_box.boxes[String(box)];
  if (!meta) throw new Error(`No box metadata for box ${box}`);

  return { box, nameCn: meta.name_cn, nameEn: meta.name_en };
}

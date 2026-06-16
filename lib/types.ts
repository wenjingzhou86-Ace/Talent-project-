// lib/types.ts
// Minimal supporting types. Result shapes + the framework.yaml schema.

export interface PerformanceResult {
  score: number; // 1..5
  label: string;
}

export interface PotentialResult {
  score: number; // 1..5
  label: string;
}

export interface BoxResult {
  box: number; // 1..9
  nameCn: string;
  nameEn: string;
}

// ---- framework.yaml schema ----

export interface ScoreBand {
  score: number;
  label: string;
  min: number | null;
  max: number | null;
}

export interface LevelBand {
  level: number;
  scores: number[];
}

export interface BoxMeta {
  name_cn: string;
  name_en: string;
}

export interface Framework {
  version: number;
  performance: { bands: ScoreBand[] };
  potential: { bands: ScoreBand[] };
  nine_box: {
    level_bands: LevelBand[];
    boxes: Record<string, BoxMeta>;
  };
}

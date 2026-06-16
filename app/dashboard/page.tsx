"use client";

import { useState } from "react";

// ---- types (local to the UI; mirror the API response shape) ----
type Result = {
  employeeId: string;
  performanceScore: number;
  potentialScore: number;
  box: number;
  nameCn: string;
  nameEn: string;
};

// Sample roster so the grid is populated without manual entry.
// HR users would normally feed real data in; this demonstrates the view.
const SAMPLE: Array<{
  employeeId: string;
  achievementRatio: number;
  yearsToReady: number;
}> = [
  { employeeId: "Alice Chen", achievementRatio: 1.3, yearsToReady: 0.5 },
  { employeeId: "Bob Martinez", achievementRatio: 1.05, yearsToReady: 0.8 },
  { employeeId: "Carol Tan", achievementRatio: 0.95, yearsToReady: 2.5 },
  { employeeId: "David Lee", achievementRatio: 1.25, yearsToReady: 3.5 },
  { employeeId: "Eve Wong", achievementRatio: 0.6, yearsToReady: 6 },
  { employeeId: "Frank Ng", achievementRatio: 0.85, yearsToReady: 1.2 },
  { employeeId: "Grace Lim", achievementRatio: 1.1, yearsToReady: 2.2 },
  { employeeId: "Henry Koh", achievementRatio: 0.95, yearsToReady: 0.9 },
];

// Visual grid order (matches the PDF): rows top->bottom are potential
// High/Mid/Low; columns left->right are performance Low/Mid/High.
// Each cell's box number is fixed by box = (perfLevel-1)*3 + potLevel.
const GRID: number[] = [3, 6, 9, 2, 5, 8, 1, 4, 7];

const COL_LABELS = ["Performance: Low", "Performance: Mid", "Performance: High"];
const ROW_LABELS = ["Potential: High", "Potential: Mid", "Potential: Low"];

export default function DashboardPage() {
  const [results, setResults] = useState<Result[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runEvaluation() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/batch-evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(SAMPLE),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Evaluation failed");
      setResults(data.results as Result[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Evaluation failed");
    } finally {
      setLoading(false);
    }
  }

  // Group results by box number for placement into the grid.
  const byBox = new Map<number, Result[]>();
  if (results) {
    for (const r of results) {
      const list = byBox.get(r.box) ?? [];
      list.push(r);
      byBox.set(r.box, list);
    }
  }

  return (
    <div className="tr-dash">
      <header className="tr-head">
        <div>
          <h2 className="tr-title">Talent 9-Box</h2>
          <p className="tr-sub">
            Performance against potential, across the organization.
          </p>
        </div>
        <button
          className="tr-run"
          onClick={runEvaluation}
          disabled={loading}
        >
          {loading ? "Evaluating\u2026" : results ? "Re-run sample" : "Load sample"}
        </button>
      </header>

      {error ? <div className="tr-error">{error}</div> : null}

      {!results && !error ? (
        <div className="tr-empty">
          Load the sample roster to populate the grid.
        </div>
      ) : null}

      {results ? (
        <div className="tr-grid-wrap">
          {/* column labels */}
          <div className="tr-corner" />
          <div className="tr-col-labels">
            {COL_LABELS.map((l) => (
              <span key={l} className="tr-axis">
                {l}
              </span>
            ))}
          </div>

          {/* row labels */}
          <div className="tr-row-labels">
            {ROW_LABELS.map((l) => (
              <span key={l} className="tr-axis">
                {l}
              </span>
            ))}
          </div>

          {/* the 3x3 grid */}
          <div className="tr-grid">
            {GRID.map((box) => {
              const people = byBox.get(box) ?? [];
              const meta = people[0];
              return (
                <div key={box} className={`tr-box tr-box-${box}`}>
                  <div className="tr-box-head">
                    <span className="tr-box-no">{box}</span>
                    <span className="tr-box-name">
                      {meta ? meta.nameCn : boxNameFallback(box).cn}
                      <em>{meta ? meta.nameEn : boxNameFallback(box).en}</em>
                    </span>
                    <span className="tr-box-count">{people.length}</span>
                  </div>
                  <div className="tr-chips">
                    {people.map((p) => (
                      <span key={p.employeeId} className="tr-chip">
                        <strong>{p.employeeId}</strong>
                        <span className="tr-chip-score">
                          P{p.performanceScore}/{p.potentialScore}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      <Styles />
    </div>
  );
}

// Names shown for empty boxes (no employee landed there). Kept in the UI only
// for display; the engine remains the source of truth for populated boxes.
function boxNameFallback(box: number): { cn: string; en: string } {
  const names: Record<number, { cn: string; en: string }> = {
    1: { cn: "\u672a\u80dc\u4efb\u8005", en: "Underperformer" },
    2: { cn: "\u5173\u6ce8\u5458\u5de5", en: "Watch Employee" },
    3: { cn: "\u5f85\u53d1\u5c55\u8005", en: "To-Be-Developed" },
    4: { cn: "\u57fa\u672c\u80dc\u4efb", en: "Basically Competent" },
    5: { cn: "\u4e2d\u575a\u529b\u91cf", en: "Core Backbone" },
    6: { cn: "\u660e\u65e5\u4e4b\u661f", en: "Rising Star" },
    7: { cn: "\u719f\u7ec3\u5458\u5de5", en: "Skilled Employee" },
    8: { cn: "\u7ee9\u6548\u4e4b\u661f", en: "Performance Star" },
    9: { cn: "\u660e\u661f\u4eba\u624d", en: "Star Talent" },
  };
  return names[box];
}

function Styles() {
  return (
    <style>{`
      .tr-dash { max-width: 1000px; }
      .tr-head {
        display: flex; align-items: flex-end; justify-content: space-between;
        gap: 16px; margin-bottom: 28px;
      }
      .tr-title { font-size: 26px; font-weight: 650; letter-spacing: -0.01em; }
      .tr-sub { color: var(--muted); font-size: 14px; margin-top: 4px; }
      .tr-run {
        border: 1px solid var(--text); background: var(--text); color: #fff;
        font-size: 13px; font-weight: 550; padding: 9px 16px; border-radius: 6px;
        cursor: pointer;
      }
      .tr-run:disabled { opacity: 0.5; cursor: default; }
      .tr-run:hover:not(:disabled) { background: #000; }
      .tr-error {
        background: #fdecec; border: 1px solid #f3c0c0; color: #9b2c2c;
        padding: 12px 14px; border-radius: 6px; font-size: 13px; margin-bottom: 20px;
      }
      .tr-empty {
        border: 1px dashed var(--border); border-radius: 8px; padding: 40px;
        text-align: center; color: var(--muted); font-size: 14px;
      }

      /* grid scaffold: corner + column labels on top, row labels at left */
      .tr-grid-wrap {
        display: grid;
        grid-template-columns: 110px 1fr;
        grid-template-rows: auto 1fr;
        gap: 8px;
      }
      .tr-corner { grid-column: 1; grid-row: 1; }
      .tr-col-labels {
        grid-column: 2; grid-row: 1;
        display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px;
      }
      .tr-row-labels {
        grid-column: 1; grid-row: 2;
        display: grid; grid-template-rows: repeat(3, 1fr); gap: 10px;
      }
      .tr-axis {
        font-size: 11px; font-weight: 600; letter-spacing: 0.04em;
        text-transform: uppercase; color: var(--muted);
        display: flex; align-items: center; justify-content: center;
        text-align: center;
      }
      .tr-row-labels .tr-axis { writing-mode: horizontal-tb; }

      .tr-grid {
        grid-column: 2; grid-row: 2;
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        grid-template-rows: repeat(3, minmax(150px, auto));
        gap: 10px;
      }
      .tr-box {
        border: 1px solid var(--border); border-radius: 8px; background: #fff;
        padding: 12px; display: flex; flex-direction: column; gap: 10px;
        min-width: 0;
      }
      .tr-box-head {
        display: flex; align-items: baseline; gap: 8px;
        border-bottom: 1px solid var(--border); padding-bottom: 8px;
      }
      .tr-box-no {
        font-size: 12px; font-weight: 700; color: #fff; background: var(--muted);
        width: 20px; height: 20px; border-radius: 5px;
        display: inline-flex; align-items: center; justify-content: center;
        flex-shrink: 0;
      }
      .tr-box-name {
        font-size: 13px; font-weight: 600; line-height: 1.2; flex: 1; min-width: 0;
      }
      .tr-box-name em {
        display: block; font-style: normal; font-weight: 400; font-size: 11px;
        color: var(--muted);
      }
      .tr-box-count {
        font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums;
      }
      .tr-chips { display: flex; flex-wrap: wrap; gap: 6px; align-content: flex-start; }
      .tr-chip {
        display: inline-flex; align-items: center; gap: 6px;
        background: var(--bg); border: 1px solid var(--border);
        border-radius: 999px; padding: 4px 10px; font-size: 12px;
      }
      .tr-chip strong { font-weight: 550; }
      .tr-chip-score {
        color: var(--muted); font-variant-numeric: tabular-nums; font-size: 11px;
      }

      /* tier accents keyed to box number (top tier = warm, low tier = cool grey) */
      .tr-box-9 .tr-box-no, .tr-box-8 .tr-box-no, .tr-box-6 .tr-box-no { background: #1f7a4d; }
      .tr-box-7 .tr-box-no, .tr-box-5 .tr-box-no, .tr-box-3 .tr-box-no { background: #b7791f; }
      .tr-box-4 .tr-box-no, .tr-box-2 .tr-box-no, .tr-box-1 .tr-box-no { background: #9aa1a9; }
      .tr-box-9 { border-color: #bfe3cf; }
      .tr-box-8, .tr-box-6 { border-color: #d4ecdd; }

      @media (max-width: 720px) {
        .tr-grid-wrap { grid-template-columns: 1fr; }
        .tr-corner, .tr-col-labels, .tr-row-labels { display: none; }
        .tr-grid { grid-column: 1; }
      }
    `}</style>
  );
}

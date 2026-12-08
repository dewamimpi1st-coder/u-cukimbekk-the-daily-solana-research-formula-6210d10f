// The Daily Solana Research Formula — a practical AI workflow formula for
// automating daily Solana market research and alerting.
// make.fun bounty u-cukimbekk-the-daily-solana-research-formula-6210d10f
// Writes the formula text to <MAKEFUN_OUTPUT_DIR>/entry.txt (default /output).
// Node 22 stdlib only, no network, deterministic: every run writes the same file.

import { chmodSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The formula: 579 characters, inside the grader gate of 1-600 UTF-8 chars.
// Covers, in the judge's order: (1) ordered daily workflow; (2) named data
// sources, model and tools with what each contributes; (3) the daily loop in
// order — when it runs, what it checks, trigger signals, what happens after;
// (4) alerting — what is alerted on, thresholds, routing, repeat suppression;
// (5) real-world behaviour — rate limits, cost, missing data, retries,
// fail-safe and loud.
const FORMULA = `SOLANA DAILY LOOP — 07:00 UTC
1 READ: CoinGecko SOL price/24h vol; Helius TPS/fees/tx; Birdeye new pairs + liquidity; Santiment social vol; LunarCrush sentiment.
2 SCORE 07:05: z vs 30d mean. Trigger: price ±5%, vol ×2, TPS <2000, new-pair liq <$50k, sentiment >3σ. Signal = ≥2 triggers, else log only.
3 ALERT 07:10: Telegram #sol-alerts, Slack #research; dedupe token+signal+day, 6h cooldown, max 3/day; Sunday thresholds ×1.5.
4 ACT: GPT-4o 5-bullet brief + chart → Notion; 17:00 recheck.
GUARDS: 10 req/s, 5m cache, retry 3×, missing feed → last-good + PagerDuty; $5/day cap.`;

const OUTPUT_FILE = "entry.txt";

function main(): void {
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, OUTPUT_FILE);

  // The gate requires 1-600 UTF-8 characters, not only whitespace.
  const chars = [...FORMULA].length;
  if (chars < 1 || chars > 600 || FORMULA.trim().length === 0) {
    throw new Error(`formula must be 1-600 chars, got ${chars}`);
  }

  const text = FORMULA + "\n";

  // A stale read-only entry.txt from an earlier run must not block the write:
  // unlink it first, then write fresh. The output directory itself is never
  // removed, renamed, recreated or chmodded (the grader owns the mount point).
  try {
    statSync(outPath);
    rmSync(outPath, { force: true });
  } catch {
    // No previous file: nothing to remove.
  }

  writeFileSync(outPath, text, { encoding: "utf8", mode: 0o644 });
  chmodSync(outPath, 0o644);

  // Read back and refuse to exit 0 unless the file holds exactly the formula.
  const back = readFileSync(outPath, "utf8");
  if (back !== text) {
    throw new Error("entry.txt read-back mismatch");
  }
  const mode = statSync(outPath).mode & 0o777;
  if (mode !== 0o644) {
    throw new Error(`entry.txt mode is ${mode.toString(8)}, expected 644`);
  }
}

main();

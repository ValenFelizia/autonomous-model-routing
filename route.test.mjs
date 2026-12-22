import assert from "node:assert/strict";
import test from "node:test";
import { candidates, parseScores, rank } from "./route.mjs";

const now = Date.parse("2026-12-22T12:00:00Z");
const row = (name, vendor, score, cost) => ({
  name,
  model_creator: { name: vendor },
  evaluations: { artificial_analysis_intelligence_index: score },
  artificial_analysis_intelligence_index_cost: { cost_per_task: { total_cost: cost } },
});
const provider = (slugs, efforts, windows = []) => ({
  enabled: true,
  status: "ready",
  checkedAt: new Date(now).toISOString(),
  usageLimits: { windows },
  models: slugs.map((slug) => ({
    slug,
    capabilities: { optionDescriptors: [{ id: "effort", options: efforts.map((id) => ({ id })) }] },
  })),
});
const pick = (providers, lanes, scores, floor, released = {}) => {
  const policy = { maxEffort: "xhigh", lanes };
  const { rows } = candidates({ policy, providers, data: { scores: parseScores(scores), inputs: {}, released }, now });
  return rank(rows.filter((r) => r.approved), { floor });
};

test("a release replaces the version before it, even before it has a score", () => {
  const lanes = [{ provider: "claude", families: ["claude-opus"] }];
  const providers = { claude: provider(["claude-opus-5-5", "claude-opus-5-6"], ["low"]) };
  const old = row("Claude Opus 5.5 (Low, Default Fallback)", "Anthropic", 50, 3);
  const [unscored] = pick(providers, lanes, [old], 40);
  assert.equal(unscored.target.model, "claude-opus-5-6");
  assert.equal(unscored.borrowed, "claude-opus-5-5");
  // Antigravity lists one slug per family, so the old one is gone when the new one arrives.
  const [alone] = pick({ claude: provider(["claude-opus-5-6"], ["low"]) }, lanes, [old], 40);
  assert.equal(alone.borrowed, "claude-opus-5-5");
  const [scored] = pick(providers, lanes, [old, row("Claude Opus 5.6 (Low, Default Fallback)", "Anthropic", 59, 1.44)], 40);
  assert.deepEqual([scored.score, scored.borrowed], [59, null]);
});

test("a dated checkpoint that clears the floor earns the role its predecessor missed", () => {
  const lanes = [{ provider: "opencode", families: ["deepseek-flash"] }];
  const old = row("DeepSeek V4.1 Flash 1017 (High)", "DeepSeek", 31, 1);
  const slugs = ["vercel/deepseek/deepseek-v4.1-flash", "vercel/deepseek/deepseek-v4.1-flash-1017"];
  assert.deepEqual(pick({ opencode: provider(slugs, ["high"]) }, lanes, [old], 35), []);
  slugs.push("vercel/deepseek/deepseek-v4.1-flash-1214");
  const [best] = pick({ opencode: provider(slugs, ["high"]) }, lanes, [old, row("DeepSeek V4.1 Flash 1214 (High)", "DeepSeek", 36, 0.96)], 35);
  assert.equal(best.target.model, "vercel/deepseek/deepseek-v4.1-flash-1214");
  // Checkpoints are month and day: 0110 of the next year is newer than 1214.
  slugs.push("vercel/deepseek/deepseek-v4.1-flash-0110");
  const january = pick({ opencode: provider(slugs, ["high"]) }, lanes, [row("DeepSeek V4.1 Flash 1214 (High)", "DeepSeek", 36, 0.96)], 35, {
    "deepseek-v4-1-flash-1017": "2026-10-17",
    "deepseek-v4-1-flash-1214": "2026-12-14",
  });
  assert.equal(january[0]?.target.model, "vercel/deepseek/deepseek-v4.1-flash-0110");
});

test("cost per task orders the picks, and quota overrides it", () => {
  const lanes = [
    { provider: "claude", families: ["claude-opus"] },
    { provider: "google", families: ["gemini-neon"] },
  ];
  const scores = [
    row("Claude Opus 5.6 (Low)", "Anthropic", 59, 1.44),
    row("Claude Opus 5.6 (Xhigh)", "Anthropic", 62, 3.48),
    row("Gemini 4 Neon (Low)", "Google", 57, 4.39),
  ];
  const order = (usedPercent) => {
    const week = [{ id: "week", usedPercent, resetsAt: "2026-12-26T12:00:00Z" }];
    const providers = { claude: provider(["claude-opus-5-6"], ["low", "xhigh"], week), google: provider(["gemini-4-neon"], ["low"]) };
    return pick(providers, lanes, scores, 56).map((r) => `${r.family} ${r.effort}`);
  };
  assert.deepEqual(order(20), ["claude-opus low", "gemini-neon low"]);
  assert.deepEqual(order(85), ["gemini-neon low", "claude-opus low"]);
  assert.deepEqual(order(100), ["gemini-neon low"]);
});

test("free and paid doors to one model both count, though only the display name has the checkpoint", () => {
  const lanes = [
    { provider: "opencode", models: "^opencode-go/", families: ["deepseek-flash"], costFactor: 0.17 },
    { provider: "opencode", models: "-free$", families: ["deepseek-flash"], costFactor: 0 },
  ];
  const opencode = provider(["opencode-go/deepseek-v4.1-flash", "opencode/deepseek-v4.1-flash-free"], ["high"]);
  opencode.models[0].name = "DeepSeek V4.1 Flash 1214";
  opencode.models[1].name = "DeepSeek V4.1 Flash 1214 Free";
  const picks = pick({ opencode }, lanes, [row("DeepSeek V4.1 Flash 1214 (High)", "DeepSeek", 36, 0.96)], 35);
  assert.deepEqual(picks.map((r) => r.target.model), ["opencode/deepseek-v4.1-flash-free", "opencode-go/deepseek-v4.1-flash"]);
});

---
name: autonomous-model-routing
description: Route non-trivial coding, architecture, debugging, testing, review, scouting, docs, DevOps, or video work across providers via delegate_task.
---

# Autonomous Model Routing

- **Video production (`TASK-VIDEO-*`):** read [`references/video.md`](references/video.md) before dispatching. Video rows override generic docs/impl; pipeline bugs stay on `TASK-DEBUG`, PR reviews on `TASK-REVIEW`.

## Rules

- Call `orchestrator_capabilities` once per thread before first `delegate_task`. Its short list omits models: dispatch the row's exact ID even when it is missing there, and treat a model as unavailable only when its dispatch fails.
- **Shared quotas:** when one is exhausted, skip every model on it until reset; a single transient `429` is not exhaustion.
  - Codex: all `codex/*`. Antigravity: all `antigravity/*`. OpenCode Go: all paid `opencode-go/*` (one monthly allowance).
  - OpenCode daily free limit (error `Free usage limit reached` or `OpenCode Go is active`): DeepSeek free and Muse Ember free. Savant (free of charge through Go) and Iceman stay usable.
- Option keys (non-obvious quirks only): `codex` -> `reasoningEffort`; `claudeAgent` -> `effort` (cap `sonnet-5-6` at `medium`, since `opus-5-6` `low` beats its `high` at equal cost; reserve `opus-5-6` for heavy/arch/debug/review/oracle/devops/`DEEP`, prefer `claudeAgent` over `antigravity/claude-*`); `antigravity` -> `thought_level` (set explicitly on `gemini-helium`); `opencode` -> `variant` (`agentrouter/*`: `low|medium|high` only; omit `options` for `iceman-free`, `ccad/qwen4-35b`).
- **Claude safeguards:** route offensive security, binary analysis, biology, LLM pretraining, and research in cryptography, number theory or complexity to the row's next non-`claudeAgent` model; Claude re-runs flagged requests on an older model. Secure coding, source-level vulnerability review and routine crypto engineering follow the row as written.
- **Allowlist:** through `opencode`, dispatch only the exact model IDs named in this skill.
- **DeepSeek pair:** `opencode-go/deepseek-v4.1-flash` in any row means Go first, then `opencode/deepseek-v4.1-flash-free` at the same `variant`. At DeepSeek peak (double price; check `date -u`: Mon-Fri 01:00-04:00 and 06:00-10:00 UTC) start with free, unless the input nears its 200K ctx limit.
- Model limits:
  - `opencode-go/subq-savant-1.4-free`: 4M ctx, little independent evidence; give it code only when tests verify the result.
  - `ccad/qwen4-35b`: free UNC academic service, 512K ctx, no SLA; non-commercial work only.
  - `codex/gpt-6.3-astra`: `persistent` only if explicitly requested on `TASK-DEEP`; verify its factual/external claims (AA-Omniscience 64%).

## Task Routing & Required Skills

| Task | Trigger | Primary | Fallback 1 | Fallback 2 / Free | Coord Skills | Child Skills (inject `SKILL.md` path) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TASK-ARCH` | Schema, API, contract, design | `antigravity/gemini-4-neon` (`xhigh`) | `claudeAgent/claude-opus-5-6` (`high`) | `codex/gpt-6.3-astra` (`xhigh`) -> `codex/gpt-6.2-sol` (`high`) -> `opencode-go/deepseek-v4.1-flash` (`max`) | `brainstorming`, `grilling`, `writing-plans` | `codebase-design` (+ `improve-codebase-architecture` / `domain-modeling` / `prototype` if needed) |
| `TASK-DEBUG` | Bug, flake, race, root cause | `claudeAgent/claude-opus-5-6` (`high`) | `codex/gpt-6.3-astra` (`high`) | `opencode-go/deepseek-v4.1-flash` (`max`) | Gather repro/error only | `systematic-debugging`, `verification-before-completion` (+ `test-driven-development` if fixing) |
| `TASK-IMPL-HEAVY` | Multi-file feature or refactor | `claudeAgent/claude-opus-5-6` (`medium`) | `antigravity/gemini-pro-orchestrator-neon` (`high`) | `antigravity/gemini-4-neon` (`high`) -> `opencode-go/deepseek-v4.1-flash` (`max`) | `writing-plans` / SDD, `using-git-worktrees`, `requesting-code-review` | `test-driven-development`, `codebase-design`, `verification-before-completion` |
| `TASK-IMPL-MECH` | Bounded edit or mechanical refactor | `opencode-go/deepseek-v4.1-flash` (`high`) | `opencode-go/subq-savant-1.4-free` (`high`) -> `antigravity/gemini-helium` (`high`) -> `agentrouter/deepseek-v4.1-flash` (`high`) | `codex/gpt-6.1-terra` (`low`) -> `claudeAgent/claude-haiku-5-5` (`medium`) | `dispatching-parallel-agents` (if disjoint) | `test-driven-development`, `verification-before-completion` (or `resolving-merge-conflicts`) |
| `TASK-IMPL-STD` | Small CRUD/UI/handler edit | `antigravity/gemini-helium` (`high`) | `claudeAgent/claude-sonnet-5-6` (`medium`) -> `codex/gpt-6.1-terra` (`high`) | `opencode-go/deepseek-v4.1-flash` (`high`) -> `opencode-go/subq-savant-1.4-free` (`high`) | `verification-before-completion` | `test-driven-development`, `verification-before-completion` (+ `prototype` if UI exploration) |
| `TASK-TEST-ORACLE` | Test strategy, invariants, oracle | `codex/gpt-6.3-astra` (`medium`) | `claudeAgent/claude-opus-5-6` (`medium`) | `opencode-go/deepseek-v4.1-flash` (`max`) | Supply contracts & seams | `codebase-design`, `test-driven-development` (+ `domain-modeling` if needed) |
| `TASK-TEST-GEN` | Unit tests, mocks, TDD fixtures | `opencode-go/deepseek-v4.1-flash` (`high`) | `opencode-go/subq-savant-1.4-free` (`high`) -> `antigravity/gemini-helium` (`high`) -> `agentrouter/deepseek-v4.1-flash` (`high`) | `codex/gpt-6.1-terra` (`low`) -> `claudeAgent/claude-haiku-5-5` (`medium`) | `dispatching-parallel-agents` | `test-driven-development` (`writing-good-tests.md`), `verification-before-completion` |
| `TASK-REVIEW` | PR review or pre-merge audit | `codex/gpt-6.2-sol` (`high`) | `claudeAgent/claude-opus-5-6` (`high`) | `opencode-go/deepseek-v4.1-flash` (`max`) | `requesting-code-review` / `receiving-code-review` | GitHub PR: `pr-reviewer`, `code-review` (inline), `verification-before-completion` \| Pre-merge: `code-review` (inline), `verification-before-completion` |
| `TASK-SCOUT` | Multi-file scan, logs, external docs | Repo/logs: `opencode/muse-ember-1.1-free` (`high`); external: `antigravity/gemini-helium` (`medium`); >1M ctx: `opencode-go/subq-savant-1.4-free` (`low`) | Repo/logs: `opencode-go/deepseek-v4.1-flash` (`low`) -> `ccad/qwen4-35b`; external: `opencode-go/deepseek-v4.1-flash` (`low`) | Repo/logs: `antigravity/gemini-helium` (`low`) | Minimal | Repo/logs: none \| External docs/APIs: `research` |
| `TASK-DOCS` | Markdown, guides, PR body, scripts | `opencode/muse-ember-1.1-free` (`high`) | `opencode-go/deepseek-v4.1-flash` (`low`) -> `ccad/qwen4-35b` | `antigravity/gemini-helium` (`medium`) | Assign disjoint doc paths | `verification-before-completion` (+ `writing-for-agents` / `pr` / `domain-modeling` if needed) |
| `TASK-DEVOPS-CRIT` | Prod CI/CD, IAM, migrations, deploy | `claudeAgent/claude-opus-5-6` (`high`) | `codex/gpt-6.3-astra` (`high`) | `opencode-go/deepseek-v4.1-flash` (`max`) | Human approval first + `finishing-a-development-branch` | `verification-before-completion` (+ `systematic-debugging` / `wizard` / `pr`) |
| `TASK-DEEP` | Security audit, formal math, long-horizon (`deep:` or explicit only) | `codex/gpt-6.3-astra` (`max`) | `antigravity/gemini-4-carbon` (`high`) | `claudeAgent/claude-opus-5-6` (`max`) -> `antigravity/gemini-4-neon` (`xhigh`) | `brainstorming`, `grilling` | `verification-before-completion`, `systematic-debugging` (+ `codebase-design` / `test-driven-development`) |

## Execution & Fallback

1. **Throughput:** blocking gates first -> parallelize only disjoint writes/worktrees -> serialize shared state -> fewest workers needed.
2. **Plan -> execute:** `TASK-IMPL-HEAVY` without an approved plan -> strong model writes plan only (`writing-plans`), then run `subagent-driven-development` passing an explicit model per task: complete code/single-file mechanical -> `TASK-IMPL-MECH`; prose spec or 2+ integrated files -> `TASK-IMPL-STD` (never below); design judgment/broad context -> `TASK-IMPL-HEAVY`. Final review stays on `TASK-REVIEW`; fix rounds 4-5 escalate one tier.
3. **Fallbacks (`429` / >90s timeout / >10-file batch / billing, auth, `Model unavailable`):** advance autonomously down the row and state which model ran. Row exhausted:
   - Code/tests/shell: the `opencode` steps of the `TASK-IMPL-MECH` row -> `ccad/qwen4-35b` -> `opencode/iceman-free`.
   - Docs/scouting/multimodal: the `TASK-DOCS` row.
4. **Escalation:** after 2 failures of the same gate on the same tier in `TASK-DEBUG`/`TASK-TEST-ORACLE`, or fix rounds 4-5 on `codex/gpt-6.2-sol`, dispatch a fresh `codex/gpt-6.3-astra` (`xhigh`) with failed-attempt evidence (or `claudeAgent/claude-opus-5-6` `xhigh` if Codex is limited).
5. **Fresh reviews:** new `delegate_task` (`mode: "async"`) per `TASK-REVIEW` round, never `t3_thread_send`.

## Worker Brief (`delegate_task`)

Send only (never transcripts):
1. **Goal & base:** 1-2 paragraphs, branch/head SHA, dirty state.
2. **Read first (`SKILL.md`):** the absolute path on this machine of each `Child Skills` entry, resolved before dispatch (usually `~/.agents/skills/<id>/SKILL.md`). Leave out the ones that are not installed and say so.
3. **Scope:** paths, lines, full/incremental diff, test/CI logs (never base SHA alone when uncommitted edits exist).
4. **Constraints:** non-goals, *"no commits"*, *"no nested subagents"*, *"simulate if hardware missing"*.
5. **Done & return:** verification command, exit-0 proof, surface (`build` | `simulator` | `hardware`).

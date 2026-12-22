# autonomous-model-routing

An agent skill for [T3 Code](https://github.com/pingdotgg/t3code). It tells the main agent which model to hand each kind of task to (architecture, debugging, implementation, tests, review, scouting, docs, DevOps, video), what to fall back to when a quota runs out, and what to put in the worker's brief.

It is my own setup, shared as a starting point. The model choices reflect my subscriptions, my budget and the benchmarks as of December 2026, so expect to edit the tables.

## Install

```sh
git clone https://github.com/iledesma08/autonomous-model-routing ~/.agents/skills/autonomous-model-routing
```

If your agent reads skills from another folder, clone or link it there (Claude Code: `~/.claude/skills/`).

## What it needs

- T3 Code, for the `delegate_task` and `orchestrator_capabilities` tools.
- At least two of the providers the tables use: `claudeAgent`, `codex`, `antigravity`, `opencode`.
- The skills named in the tables. Most come from [obra/superpowers](https://github.com/obra/superpowers) and [mattpocock/skills](https://github.com/mattpocock/skills). `pr-reviewer` and `papercraft` are not included here: replace them with your own or remove them.

## Adapt it

1. In `SKILL.md` and `references/video.md`, remove the models you have no access to. The next one in the row takes over.
2. Check the `opencode` models first. `opencode-go/*` needs an OpenCode Go plan. `agentrouter/*` and `ccad/*` are custom providers from my OpenCode config and will not exist in yours; `ccad` is a university service for non-commercial work only.
3. Review the quota, peak-hour and effort rules under **Rules**. They match my plans.
4. To have the agent use it without being asked, add a line to your `AGENTS.md` or `CLAUDE.md`:

   > For non-trivial work, route per the `autonomous-model-routing` skill and dispatch with `delegate_task`.

## Files

- `SKILL.md`: rules, task table, fallbacks and worker brief.
- `references/video.md`: the video production rows, read only for video tasks.

## License

[MIT](LICENSE)

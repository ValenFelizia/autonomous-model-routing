# Video Production Routing

Exhaust a row's fallbacks before the generic overflow, and require matching media capabilities at each step.

| Task | Trigger | Primary | Fallback 1 | Fallback 2 / Free | Coord Skills | Child Skills (inject `SKILL.md` path) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TASK-VIDEO-SCRIPT` | Hook, script, beats and dialogue | `claudeAgent/claude-opus-5-6` (`high`) | `antigravity/gemini-4-neon` (`high`) | `codex/gpt-6.3-astra` (`high`) | Supply audience, runtime and sources | `research` for factual claims |
| `TASK-VIDEO-ART` | Storyboard, character sheets, composition and covers | `antigravity/gemini-4-neon` (`high`) | `claudeAgent/claude-opus-5-6` (`high`) | `codex/gpt-6.3-astra` (`high`) | Supply approved references | `papercraft` for paper scenes |
| `TASK-VIDEO-MOTION` | New or redesigned scene code, camera, transitions and variant previews | `claudeAgent/claude-opus-5-6` (`high`) | `codex/gpt-6.3-astra` (`high`) | `antigravity/gemini-4-neon` (`high`) | Pin approved assets and shot timings | `papercraft` for paper scenes, `verification-before-completion` |
| `TASK-VIDEO-AUDIO` | Voice direction, music, effects, mix and caption design | `codex/gpt-6.3-astra` (`high`) | `antigravity/gemini-4-neon` (`high`) | `claudeAgent/claude-opus-5-6` (`high`) | Supply approved script and voice choices | Matching audio skill when used, `verification-before-completion` |
| `TASK-VIDEO-TWEAK` | Exact-value edit to an approved cut: frame offsets, caption timings, set volumes, named parameters | `opencode-go/deepseek-v4.1-flash` (`high`) | `antigravity/gemini-helium` (`high`) | Motion: `claudeAgent/claude-opus-5-6` (`high`); audio/captions: `codex/gpt-6.3-astra` (`high`) | Supply file, current value and target value | `papercraft` for paper scenes, `verification-before-completion` |
| `TASK-VIDEO-CHECK` | Manifest, ffprobe data, cue arithmetic and export inventory | `opencode-go/deepseek-v4.1-flash` (`high`) | `antigravity/gemini-helium` (`low`) | `codex/gpt-6.1-terra` (`high`) | Supply expected specs and measured data | `verification-before-completion` |
| `TASK-VIDEO-QA` | Independent playback review of a cut or reframe | `antigravity/gemini-4-neon` (`high`) | `codex/gpt-6.3-astra` (`high`) | `antigravity/gemini-helium` (`high`) | Provide the cut and approved baseline | Video understanding when available, `verification-before-completion` |
| `TASK-VIDEO-PACKAGE` | Export variants, title, description, tags and release checklist | `opencode-go/deepseek-v4.1-flash` (`high`) | `codex/gpt-6.1-terra` (`high`) | `claudeAgent/claude-opus-5-6` (`high`) | Specify platforms and approved cut | `verification-before-completion` |

## Rules

- Route only the requested stage. Pass project instructions, approved versions, editable shots, formats and timing anchors; preserve accepted variants and preview changed shots in short clips before full renders.
- Resolve skill paths on the current machine before dispatch: papercraft kit or `~/.agents/skills/papercraft/SKILL.md`; ElevenLabs skills only for requested audio ops; Remotion skills only in Remotion projects.
- Align motion and captions to recorded speech within the series' subtitle baseline, emphasis and safe areas. `CHECK` reports measured diffs in frames, seconds or pixels; perceptual checks go to `QA`.
- `TWEAK` starts only once the target values are known; choosing them is `MOTION` or `AUDIO` work. `TWEAK`, `CHECK` and `PACKAGE` return `ffprobe` or script output proving each value; the coordinator reads titles and descriptions before accepting them.
- `claudeAgent` models take text and still images only: supply extracted frames, a transcript and measured audio levels.
- `QA` requires actual playback across every requested aspect ratio (transitions, poses, continuity, cropping, captions, voice, mix). Return timestamped findings and mark any unverified track/format; escalate to a capable reviewer or coordinator if lacking access.
- `PACKAGE` verifies exports and cover framing, lists file paths, separates planned/scheduled/live releases, and checks time zone/calendar conflicts. External uploads, scheduling and merges require user authorization.

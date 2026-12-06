# Anatomy skill

- Source: `wheresryan22/anatomy` (MIT), public GitHub repo; installed at upstream commit `1482e84`.
- On 2026-12-06 the user first pasted only the skill's SKILL.md; a SKILL.md-only copy was committed (`test-1@82cbb6b`). It was incomplete: it references `kit/`, `scripts/`, `examples/`, `references/`. Superseded below.
- On 2026-12-06 the full skill was copied (without its `.git`) into `.claude/skills/anatomy/` per the repo's "for one project" install, committed as `test-1@3e5e75c`. About 27 MB, mostly example HTML. No npm dependencies.
- Checked on 2026-12-06: `examples/dial-indicator` builds, output identical to upstream; `scripts/capture.mjs` screenshots it with a clean console. Other examples and the full checks were not run. The code was not reviewed in full.
- Not auto-updated: to update, copy the newer upstream again.
- First use: [Bond duration and convexity figure](bond-duration-figure.md).

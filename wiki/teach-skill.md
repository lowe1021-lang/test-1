# Teach skill

- Source: `mattpocock/skills` (MIT), folder `skills/productivity/teach`, installed at upstream commit `3e16bfa` on 2026-12-06 into `.claude/skills/teach/` (upstream LICENSE copied alongside).
- Contents: `SKILL.md` plus `MISSION-FORMAT.md`, `RESOURCES-FORMAT.md`, `LEARNING-RECORD-FORMAT.md` and `agents/openai.yaml`. Instructions only, no scripts. Read in full before install.
- As of upstream `3e16bfa` it sets `disable-model-invocation: true`, so it runs only when the user types `/teach <topic>`.
- It treats the directory it is run in as a teaching workspace (`MISSION.md`, `RESOURCES.md`, `NOTES.md`, `lessons/`, `reference/`, `learning-records/`, `assets/`). Open decision as of 2026-12-06: which folder to use for a topic, so lessons do not land in the repo root.

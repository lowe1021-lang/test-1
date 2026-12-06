# Teach skill

- Source: `mattpocock/skills` (MIT), folder `skills/productivity/teach`, installed at upstream commit `3e16bfa` on 2026-12-06 into `.claude/skills/teach/` (upstream LICENSE copied alongside).
- Contents: `SKILL.md` plus `MISSION-FORMAT.md`, `RESOURCES-FORMAT.md`, `LEARNING-RECORD-FORMAT.md` and `agents/openai.yaml`. Instructions only, no scripts. Read in full before install.
- As of upstream `3e16bfa` it sets `disable-model-invocation: true`, so it runs only when the user types `/teach <topic>`.
- It treats the directory it is run in as a teaching workspace (`MISSION.md`, `RESOURCES.md`, `NOTES.md`, `lessons/`, `reference/`, `learning-records/`, `assets/`). Open decision as of 2026-12-06: which folder to use for a topic, so lessons do not land in the repo root.
- On 2026-12-06 the first workspace was started: `learning/ml-bond-portfolio/` (mission: move into a PM role that uses ML in fixed income; 30 min/day, 4 days/week; basic Python). `RESOURCES.md` (17 entries) was compiled by a subagent.
- Friction 2026-12-06: the Default environment's network blocked direct fetches of every resource host tried (nber.org, ssrn, ecb, cfainstitute, statlearning, fred, meetup...). Links were verified only through search results, not by opening the pages. Lessons that pull real ECB or FRED data are blocked until those hosts are allowed. Offered to the user; no answer yet.

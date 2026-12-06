# Node.js 26 setup

- On 2026-12-06 the cloud container shipped with Node v22.23.5 / npm 10.9.9 in `/opt/node22/bin`.
- On 2026-12-06 Node v26.14.0 / npm 11.21.3 were installed with nvm v0.41.0, at the user's request.
- On 2026-12-06 a setup script was added to the user's **Default** cloud environment (personal, shared by all their repos). It installs nvm if missing, runs `nvm install 26`, sets nvm's default to 26, and symlinks `node`, `npm`, `npx` into `~/.local/bin`, which comes before `/opt/node22/bin` on PATH. Tested in-session (exit 0; fresh shell reported v26.14.0); not yet observed in a freshly built session.
- Open: the user was told this applies to every project on the Default environment, and offered a separate environment instead. No answer as of 2026-12-06.
- Related: [Anatomy skill](anatomy-skill.md) needs Node 20.10+.

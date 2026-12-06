# GitHub access

- On 2026-12-06 pushes to `lowe1021-lang/test-1` were refused with HTTP 403 ("Claude doesn't have GitHub access ... for your organization"). Retries with backoff did not help. The user was pointed to https://claude.ai/connect-github and the Claude GitHub App install.
- Later on 2026-12-06 a push succeeded (`test-1@3e5e75c` on `claude/nodejs-npm-setup-t6gtlw`); presumably access was fixed in between, but this was not confirmed with the user.
- Note: a read-only clone of public repos works without access, through the session's git proxy.

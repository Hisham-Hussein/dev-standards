# dev-standards

Pinned copies of third-party engineering skills, shared by every project. Install:

```
/plugin install dev-standards --marketplace Hisham-Hussein/hisham-marketplace
```

Skills load with the plugin's prefix, for example `dev-standards:security-and-hardening`.

Each skill keeps its upstream license: the `LICENSE` file in its folder, or for `vercel-react-best-practices` the `license: MIT` line in its `SKILL.md` (the upstream repo has no license file).

## Skills

| Skill | Source | Commit | Local changes |
|---|---|---|---|
| `security-and-hardening`, `observability-and-instrumentation`, `shipping-and-launch`, `performance-optimization` | github.com/addyosmani/agent-skills `skills/<name>` (MIT; 4 of the repo's 26 skills) | `e997ac5b9a74eab332d5e9793bb38a38c8cfdd74` (2026-11-23) | Added the repo's `LICENSE` to each. No other changes. Updates: `node scripts/agent-skills-upstream.mjs` |
| `shadcn` | github.com/shadcn-ui/ui `skills/shadcn` (MIT) | `96da9cc7f1aa10580a3741664e2a77c721206c00` (2026-10-27) | Removed `allowed-tools` (keeps permission prompts for `npx shadcn@latest`), removed the auto-run `npx shadcn@latest info` on load, dropped `evals/`, `agents/`, `assets/`, `scripts/`; added the repo's `LICENSE.md` as `LICENSE` |
| `vercel-react-best-practices` | github.com/vercel-labs/agent-skills `skills/react-best-practices` (MIT, per its `SKILL.md`) | `1a2c79d4e6c4a2283dc2c614b6538cbe1ed5ca62` (2026-10-27) | Dropped `metadata.json` |
| `tanstack-query-best-practices` | github.com/deckardger/tanstack-agent-skills `skills/tanstack-query` (MIT, community, not official TanStack) | `b2fc14c974b2ca09b38de09c28237f240175205b` (2026-09-09) | Added the repo's `LICENSE` |
| `postgres-best-practices` | github.com/neondatabase/postgres-skills `skills/postgres-best-practices` (Apache-2.0, official Neon) | `27fe45e0f71ea89a6eaf9ea4d2e4068957c81c26` (2026-10-06) | Added the repo's `LICENSE` |

Where a skill differs from a project's own rules, that project's `CLAUDE.md` says so and wins.

## Updating

1. `node scripts/agent-skills-upstream.mjs` shows upstream's diff since the pin for the four addyosmani skills; after reading it, `--apply` copies upstream and moves the pin in this file. For the other skills, compare upstream at its new commit by hand and move its pin here.
2. Commit, raise `version` in `.claude-plugin/plugin.json`, push.
3. Locally, update the plugin from the marketplace; cloud sessions install the latest version when their setup script runs.

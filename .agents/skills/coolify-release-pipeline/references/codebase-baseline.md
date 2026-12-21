# Codebase Baseline (release-relevant)

Facts to establish before a release audit. Treat every line as **VERIFIED against the
working tree** at the time this reference was written (`master`); re-check paths, counts
and versions after any change. The authoritative worksheet is
[`readiness-checks.md`](readiness-checks.md); this file is the map of where everything
lives and what its current values are.

## Package identity

- Name: `@sinehypernova-0718/n8n-nodes-coolify`
- Version: `0.3.1` (re-read `package.json`; it moves with every release)
- Package manager: `pnpm@12.4.2` (the `packageManager` field; CI reads it via
  `pnpm/action-setup`)
- Scripts: `build`, `build:watch`, `dev`, `lint`, `lint:fix`, `release` (`n8n-node
release`), `release:local` (`release-it`), `typecheck` (`tsc --noEmit`),
  `prepublishOnly` (`n8n-node prerelease`), `changelog` (`auto-changelog -p`)
- **No `test` script.** Gates are `typecheck`, `lint`, `build`.
- Shipped files: `["dist"]` only (`package.json.files`)
- `n8n` block: `n8nNodesApiVersion: 1`, `strict: true`,
  `nodes: ["dist/nodes/Coolify/Coolify.node.js"]`,
  `credentials: ["dist/credentials/CoolifyApi.credentials.js"]`
- Dev tooling: `@n8n/node-cli` (`*`, installed **0.52.6** ≥ 0.23.0 — required for the
  provenance flag), ESLint 9.29.0, Prettier 3.8.3, TypeScript 5.9.3, release-it 20.2.0
- Peer dependency: `n8n-workflow`
- Default branch: `master` (not `main`). Node.js ≥ 22.

## Release tooling

### `.release-it.json` (current values)

| Key                           | Value                                                                                  |
| ----------------------------- | -------------------------------------------------------------------------------------- |
| `git.requireBranch`           | `"master"`                                                                             |
| `git.requireCleanWorkingDir`  | `true`                                                                                 |
| `git.requireUpstream`         | `true`                                                                                 |
| `git.requireCommits`          | `true`                                                                                 |
| `git.commit` / `tag` / `push` | `true` / `true` / `true`                                                               |
| `git.tagName`                 | `"v${version}"`                                                                        |
| `git.changelog`               | `git --no-pager log --pretty=format:"- %s ([%h](.../commit/%H))" ${from}..HEAD`        |
| `npm.publish`                 | `false` — CI publishes, not the local run                                              |
| `github.release`              | `true`                                                                                 |
| `hooks`                       | `before:init` → `pnpm run lint && pnpm run build`; `after:bump` → `pnpm run changelog` |

Hook keys are **colon form only**: release-it resolves hooks as
`hooks[name.join(':')]`, so `before:init`, `after:bump`, `after:release` fire and
`afterBump` is silently ignored. The `git.changelog` command renders the GitHub Release
notes as linked commit bullets; it must be tested with `${from}` replaced by the previous
tag before the release (see [`release-execution.md`](release-execution.md)).

### Codex file (`nodes/Coolify/Coolify.node.json`)

- `node`: `@sinehypernova-0718/n8n-nodes-coolify.coolify` (matches node `name`)
- `nodeVersion`: `"2.0"` — derived from the node's `version: [1, 2]`, **not** from
  `package.json.version`; the highest version rendered as a decimal string
- `codexVersion`: `"1.0"` — the codex **file-format** version, never the package version
- `resources.credentialDocumentation` / `resources.primaryDocumentation`: non-empty URLs
- The shipped copy at `dist/nodes/Coolify/Coolify.node.json` must carry the same
  `nodeVersion` / `codexVersion` — rebuild before reading it (this is what npm publishes).

### Workflows (`.github/workflows/`)

- `ci.yml` — `pnpm install --frozen-lockfile` → `pnpm run lint` → `pnpm run build` on
  pull requests and pushes to `master`. No test job.
- `publish.yml` — triggers on `v*.*.*` tag pushes (and manual `workflow_dispatch`);
  `permissions.id-token: write` for OIDC trusted publishing and provenance; guards:
  tag↔package-version match, already-published skip (npm E404 check, fails closed
  otherwise), npm CLI ≥ 11.5.1 (fails closed); publishes via the GitHub OIDC exchange —
  no `NPM_TOKEN` / `NODE_AUTH_TOKEN` and no `registry-url` in setup-node — with
  `pnpm run release` + `RELEASE_MODE: 'true'` + `NPM_CONFIG_ACCESS: 'public'`.

## Tag and version history

- Existing tags: `v0.1.1`, `v0.1.2`, `v0.1.3`, `v0.1.4`, `v0.2.0`, `v0.3.0`, `v0.3.1`.
- Latest tag: `v0.3.1`; current package version `0.3.1` (in sync).
- README has a `### v<version>` entry for every tag; CHANGELOG has a `## [v<version>]`
  block with compare links and commit hashes.

## What a release does

`release-it` (via `pnpm run release:local`, or `pnpm exec release-it --ci
--increment=<patch|minor|major>`) runs `before:init` (lint + build), bumps
`package.json`, runs `after:bump` (`pnpm run changelog`), commits the bump + regenerated
changelog as `Release <version>`, tags `v<version>`, and pushes. The tag push triggers
`publish.yml`, which builds and publishes to npm with provenance. `npm.publish: false`
means the local run never publishes directly; CI owns publication.

`release-it` reads `GITHUB_TOKEN` (not `GH_TOKEN`) for the GitHub Release step; a local
run without it warns and falls back to a browser link while commit/tag/push/npm-publish
all still happen. The GitHub Release is then completed manually with `gh release create`.

## Known post-release state

The changelog block generated at release time has **no date** and omits its own
`Release <version>` commit, because the tag and that commit are created moments later.
Both appear at the next regeneration. This is expected; do not hand-edit the block.

## Related references

- Worksheet: [`readiness-checks.md`](readiness-checks.md)
- Runbook: [`release-execution.md`](release-execution.md)
- Failure classes: [`defect-patterns.md`](defect-patterns.md)
- Connector usage: [`mcp-methodology.md`](mcp-methodology.md)

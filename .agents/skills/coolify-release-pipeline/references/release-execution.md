# Release Execution Runbook

The ordered, step-by-step release run. `SKILL.md` defines the iron rules and the fixed
order (**audit → report → explicit approval → release → verify**); this file is the
mechanics. Always re-run the audit — never reuse a previous audit's numbers for a new
version.

## Phase 1 — readiness audit (read-only)

Run every check in [`readiness-checks.md`](readiness-checks.md). Record
`check · command · expected · observed · verdict` for each. The checks that fail in
practice, in order of how often they are missed:

- **Codex version** — `nodeVersion` must equal the node's `version` (highest, or
  `defaultVersion` when set), rendered as a decimal string: `version: [1, 2]` → `"2.0"`.
  `codexVersion` stays `"1.0"`. The filename must match the node base filename.
- **What ships, not what exists** — verification runs against `dist/`, because `files`
  is `["dist"]`. Rebuild first, then read `dist/nodes/Coolify/Coolify.node.json`.
- **Changelog completeness** — every commit in `<latest-tag>..HEAD` must appear in the
  version block being released, with its hash link. A version block is only generated
  automatically once the version is committed, so an upcoming release may legitimately
  have no block yet — report it and let `after:bump` generate it during the release.
- **README version history** — the version being released needs a `### v<version>` entry.
- **Hook keys** — release-it resolves hooks as `hooks[name.join(':')]`, so only
  `before:init`, `after:bump`, `after:release` fire. `afterBump` is silently ignored.

## Phase 2 — approval gate

Stop. Print the audit as a table (check · expected · observed · verdict), list the
blockers and the version about to be released, and request explicit approval that names:

- the version (e.g. `0.3.2`) and every commit it will contain;
- the outward-facing actions it authorises: commit, tag, push, npm publish via CI, and
  GitHub Release creation.

Silence, a pending tool call, or your own summary is not approval. "Release it" said
before the audit report is not approval for the version the audit revealed.

## Phase 3 — release execution (only after approval)

```bash
# 1. Confirm the starting state. release-it requires a clean tree and an upstream.
git status --short                        # must be empty before this point
git rev-parse --abbrev-ref HEAD           # master
git rev-list --left-right --count origin/master...HEAD   # 0 0
pnpm run typecheck                        # required standalone TypeScript gate

# 2. Release. release-it needs a GitHub token for the Release step; this shell has gh.
GH_TOKEN="$(gh auth token)" pnpm exec release-it --ci --increment=<patch|minor|major>
```

What `release-it` does: runs `before:init` (lint + build), bumps `package.json`, runs
`after:bump` (`pnpm run changelog`), commits the bump and the regenerated changelog as
`Release <version>`, tags `v<version>`, and pushes. The tag push triggers `publish.yml`.
The required `pnpm run typecheck` above is separate because it is not part of the
`before:init` hook.

Notes:

- `release-it` only reads `GITHUB_TOKEN`, not `GH_TOKEN`. Without it the GitHub Release
  step warns and falls back to a browser link while the commit, tag, push and npm publish
  all still happen. Complete the release with `gh release create` in Phase 4.
- `npm.publish` is `false` in `.release-it.json` on purpose: CI publishes with
  provenance. The local run never publishes directly.

## Phase 4 — verification and the GitHub Release

```bash
git log --oneline -1                       # "Release <version>"
git tag --points-at HEAD                   # v<version>
git ls-remote --tags origin v<version>     # tag is on the remote
gh run list --limit 2                      # CI + Publish concluded "success"
npm view <package-name> version            # may lag minutes; the Publish step is authoritative
```

Then, if no GitHub Release exists:

```bash
gh release view v<version> || \
gh release create v<version> --title "Release <version>" --notes-file <notes.md>
```

The notes are the commits of `<previous-tag>..HEAD` as linked bullets, produced by the
`git.changelog` command in `.release-it.json`. Confirm with `gh release view`.

Report: the version published, the commit and tag, the CI and Publish conclusions, the
npm version once visible, and the GitHub Release URL.

## Registry propagation

npm registry propagation can lag minutes. The **Publish workflow step conclusion** is
the source of truth — not `npm view` lag, and not "the registry still shows the old
version". If the Publish step concluded success, the package is published.

## Reporting

```text
Version:        <package version>  (previous tag <tag>)
Commits:        <n> — <subject> [<hash>], ...
Codex:          nodeVersion <observed> (expected <expected>) · codexVersion <observed>
Changelog:      <block present | generated at release> · <commits missing, if any>
README:         <entry present | missing>
Release config: <hooks valid | broken> · <publish owner>
Publish path:   <guards present | gaps>
Gates:          lint <ok> · typecheck <ok> · build <ok> · prettier <ok>
Blockers:       <list, or none>
Approval:       <version + commits + actions approved by the user>
```

## Related references

- Worksheet: [`readiness-checks.md`](readiness-checks.md)
- Baseline: [`codebase-baseline.md`](codebase-baseline.md)
- Failure classes: [`defect-patterns.md`](defect-patterns.md)
- Connector usage: [`mcp-methodology.md`](mcp-methodology.md)

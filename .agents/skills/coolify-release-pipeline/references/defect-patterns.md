# Defect Patterns and Regression Risks

Each pattern is a **general rule** followed by the **reason it bites in this repo** (and
a verified instance where one exists) and an **audit rule**. These are the ways a
Coolify release most often goes wrong. The published npm version can never be reused, so
every pattern here is cheap to check and expensive to miss.

## R1 — Codex `nodeVersion` drift from the node version

**General.** `Coolify.node.json`'s `nodeVersion` must equal the node's declared version
(highest, or `defaultVersion` when set), rendered as a decimal string. The n8n review
rejects a mismatch, and the shipped `dist/` copy is what npm actually publishes.

**Repo instance.** The tree carries a fix commit for exactly this class
(`fix(codex): match the node version the codex file declares`), so drift has happened
here before. `version: [1, 2]` with no `defaultVersion` requires `"2.0"`; `codexVersion`
is the **file-format** version and stays `"1.0"` forever — it is never the package
version.

**Audit rule.** Read the node's `version` (and any `defaultVersion`), derive the expected
`nodeVersion`, compare with the source and the rebuilt `dist/` copy. Report both observed
and expected. Do not derive `nodeVersion` from `package.json.version`.

## R2 — `afterBump` instead of `after:bump` (hook-key spelling)

**General.** release-it resolves hook keys as `hooks[name.join(':')]`, so only the colon
form (`before:init`, `after:bump`, `after:release`) fires. `afterBump` is silently
ignored — no error, no changelog regeneration.

**Repo instance.** The tree carries a fix commit for this exact class
(`fix(release): repair the release-it hooks and the github release notes`). The current
`.release-it.json` uses `before:init` and `after:bump` — valid.

**Audit rule.** Read the `hooks` keys and confirm every one is colon-form. Confirm
`after:bump` runs `pnpm run changelog`. A missing `after:bump` means the changelog block
never regenerates.

## R3 — Publishing without provenance (node-cli too old)

**General.** From May 2026 n8n requires community nodes to publish with npm provenance
statements. The `--provenance` flag is passed by `n8n-node release` only when
`@n8n/node-cli >= 0.23.0`.

**Repo instance.** `publish.yml` documents this prerequisite and the current installed
version is `0.52.6` (satisfied). The workflow sets `permissions.id-token: write` for
provenance attestation.

**Audit rule.** Read `node_modules/@n8n/node-cli/package.json` version — `>= 0.23.0`.
Confirm `publish.yml` has `id-token: write` and that `npm.publish` stays `false` locally
so CI publishes with provenance.

## R4 — Releasing a state that was never approved

**General.** The audit changes what is being released: "Release it" said before the
audit report is not approval for the version the audit revealed. The approval request
must state the version and the exact commits, and name the outward actions (commit, tag,
push, npm publish, GitHub Release).

**Repo instance.** This is the standing iron rule of the release skill; the cost of a
wrong publish is permanent.

**Audit rule.** Never proceed without an explicit approval in the current conversation
that names the version and commits. Silence, a pending tool call, or your own summary is
not approval.

## R5 — Mistaking registry lag for publish failure

**General.** npm registry propagation lags minutes after a successful publish. "The
registry still shows the old version" is not evidence of failure; "the Publish step
concluded success" is the source of truth.

**Audit rule.** Read the `gh run` conclusion of the Publish workflow, not `npm view`.
Report registry visibility as "may lag; the Publish step is authoritative".

## R6 — Tag/version mismatch shipping the wrong content

**General.** `publish.yml` fails when `v<package.json.version>` differs from the tag, so
a tag that does not match the bumped version never publishes. Creating a tag by hand
outside release-it is the classic way to hit this.

**Audit rule.** Confirm the tag `v<version>` matches `package.json.version` and that
`release-it` (not a manual `git tag`) created it. The workflow's tag guard exists to
catch this — do not bypass it.

## R7 — Re-publishing an already-published version

**General.** npm rejects a duplicate version; a "successful" rerun that skips is fine,
but publishing on unknown state is not. `publish.yml` skips when npm serves the version
(E404 check) and fails closed on any other registry error.

**Audit rule.** Confirm the already-published guard exists and fails closed. If a release
needs to be re-run, the version must be bumped again — never reuse a published version.

## R8 — Trusting "checks pass, so it's ready"

**General.** `lint` and `build` say nothing about the codex file, the changelog, the
README history, or the publish guards. They are prerequisites, not a readiness verdict.

**Repo instance.** CI runs lint + build only; the readiness checks (codex, changelog,
README, release config, publish path) are separate and must be run explicitly.

**Audit rule.** Run the full `readiness-checks.md` matrix, not just the gates. Report
each group's verdict, and mark a group you did not run as **not run**.

## R9 — Editing the release-config or changelog block by hand

**General.** `release-it` and `auto-changelog` own `.release-it.json` and the changelog
block. Hand-editing the freshly generated block (to "fix" the missing date or the missing
own commit) is overwritten at the next regeneration and can corrupt the notes.

**Repo instance.** The known post-release state: the generated block has no date and
omits its own `Release <version>` commit — by design, both appear at the next
regeneration.

**Audit rule.** Treat the generated changelog block as machine output. Report the missing
date/commit as expected, do not edit it.

## R10 — Prettier repo-wide failure blamed on the release

**General.** Several repo files are CRLF in the working tree while the index is LF, and
the Markdown tables are hand-padded wider than Prettier renders. A repo-wide
`prettier --check .` fails for reasons that pre-date any change.

**Audit rule.** Scope the Prettier check to the files the task actually touched (the
changed files). Report pre-existing failures as observations, not blockers for the
release.

## Using these patterns

- Start from the general rule, then look for the repo instance.
- Do not report a pattern as a defect without the observed value and the expected value.
- When the state is intentional and documented (e.g. the changelog block's missing date),
  classify it as **expected**, not a blocker.
- When a source is missing, classify as **UNVERIFIED**, not as a pass.

## Related references

- Worksheet: [`readiness-checks.md`](readiness-checks.md)
- Runbook: [`release-execution.md`](release-execution.md)
- Baseline: [`codebase-baseline.md`](codebase-baseline.md)
- Connector usage: [`mcp-methodology.md`](mcp-methodology.md)

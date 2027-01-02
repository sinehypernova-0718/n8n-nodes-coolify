---
name: coolify-resource-verification
description: "Use when verifying, auditing, reviewing, QA-ing or sanity-checking a Coolify resource or operation in n8n-nodes-coolify against the working tree and the upstream Coolify API contract — for example 'is this operation right?', comparing descriptions, builders, registries and dispatch, or checking retry safety, field contracts, locators, pagination or error handling before a release. Read-only: produces an evidence-labelled defect report and never edits code."
---

# Coolify Resource Verification

Audit playbook for `@sinehypernova-0718/n8n-nodes-coolify` — the read-only counterpart
of `coolify-resource-implementation`: that skill builds a resource; this one proves
whether an existing one is correct end to end, and reports what it found.

A verification task is **read-only**: never edit code/docs/memories/config, and never
commit/push/publish/release without explicit authorization. Describe fixes under
“Correction”; do not apply them. `AGENTS.md` remains the binding rulebook (approval
gates, conventions, security); this skill supplements it for verification only.

## Evidence labels

Use exactly one label on every claim:

- **VERIFIED** — read in the working tree (path + symbol) or the fetched authoritative
  source/spec. State which.
- **INFERRED** — deduced from VERIFIED facts. State the deduction.
- **UNRESOLVED** — sources conflict or unconfirmable. Report both sides; never pick
  silently.
- **UNVERIFIED** — assumed or not checked. Say so.

A memory is never evidence: code and the official contract win, and their disagreement
with a memory is itself a finding.

## Verification standards (binding)

1. A green `pnpm run lint` / `pnpm run build` proves types and style, **never** API
   correctness.
2. Following a convention proves consistency, **not** correctness — a
   wrong-but-consistent builder passes every convention check.
3. Check the official Coolify contract independently of the code. Never derive an
   endpoint, field or default from the node's own builder.
4. Verify **every operation individually**; two operations of one resource rarely share
   a contract.
5. Never invent an endpoint, parameter, header, accepted value, type, default,
   response shape, status code or permission model.
6. Never claim a command ran unless it actually ran. Report the rest as **not run**.
7. Separate **confirmed defect**, **potential defect**, **unverified behaviour** and
   **accepted limitation**.
8. Prefer evidence: path, symbol, line, source.
9. State the Coolify version (tag) and repo state (branch + commit) audited.
10. No test suite exists. “Add coverage” means: say the layer is absent, exercise the
    behaviour by reading type-checked code against the contract, flag the gap. Never
    invent a framework or a `test` script.

## Repository baseline (working tree is the truth)

The node currently exposes **thirteen resources** and **114 operations**:

| resource value    | label             | description file                                             | registry symbol                  | operations |
| ----------------- | ----------------- | ------------------------------------------------------------ | -------------------------------- | ---------: |
| `application`     | Application       | `descriptions/Application/ApplicationDescription.ts`         | `applicationRequestBuilders`     |         42 |
| `auditEvent`      | Audit Event       | `descriptions/AuditEvent/AuditEventDescription.ts`           | `auditEventRequestBuilders`      |          1 |
| `cloudInitScript` | Cloud Init Script | `descriptions/CloudInitScript/CloudInitScriptDescription.ts` | `cloudInitScriptRequestBuilders` |          5 |
| `cloudToken`      | Cloud Token       | `descriptions/CloudToken/CloudTokenDescription.ts`           | `cloudTokenRequestBuilders`      |          6 |
| `database`        | Database          | `descriptions/Database/DatabaseDescription.ts`               | `databaseRequestBuilders`        |         17 |
| `deployment`      | Deployment        | `descriptions/Deployment/DeploymentDescription.ts`           | `deploymentRequestBuilders`      |          5 |
| `destination`     | Destination       | `descriptions/Destination/DestinationDescription.ts`         | `destinationRequestBuilders`     |          6 |
| `digitalOcean`    | DigitalOcean      | `descriptions/DigitalOcean/DigitalOceanDescription.ts`       | `digitalOceanRequestBuilders`    |          5 |
| `dns`             | DNS Record        | `descriptions/Dns/DnsDescription.ts`                         | `dnsRequestBuilders`             |          9 |
| `giteaApp`        | Gitea App         | `descriptions/GiteaApp/GiteaAppDescription.ts`               | `giteaAppRequestBuilders`        |          1 |
| `githubApp`       | GitHub App        | `descriptions/GitHubApp/GitHubAppDescription.ts`             | `githubAppRequestBuilders`       |          6 |
| `gitlabApp`       | GitLab App        | `descriptions/GitLabApp/GitLabAppDescription.ts`             | `gitlabAppRequestBuilders`       |          4 |
| `hetzner`         | Hetzner           | `descriptions/Hetzner/HetznerDescription.ts`                 | `hetznerRequestBuilders`         |          7 |

Reconcile by hand on every audit: `action:` entries in a description file must equal
keys in its `<resource>RequestBuilders` registry, and the resource must appear in
`resourceRequestBuilders`, `resourceLabels` and `nodeProperties`. No test enforces
this; one drift is a finding. Never trust counts in memories/docs — the `.serena`
verification memory still describes five resources (D2).

Layered map (details in [`references/codebase-baseline.md`](references/codebase-baseline.md)):

- `Coolify.node.ts` — `execute()` dispatches `resourceRequestBuilders[resource][operation]`
  under `withOperationCollectionFallback`, then sends via `coolifyApiRequest`;
  `auditEvent:list` alone is special-cased (`fetchAuditEvents` paginates). `methods`
  wires `listSearch`/`loadOptions` to `searchFunctions/index.ts`.
- `descriptions/<Resource>/` — `<Resource>Description.ts` + sibling field modules;
  `descriptions/parameterCollections.ts` owns `groupOptionalParameters` (v1/v2 split).
- `requests/<resource>/` — one builder per operation, `<resource>RequestBuilders`
  registry in `index.ts`, field contract in `*Fields.ts`, validators in
  `parameters.ts`; `requests/types.ts` defines `CoolifyRequest`.
- `shared/` — `apiRequest.ts` (single transport), `rateLimit.ts` (retry policy, no
  n8n imports), `parameterResolution.ts`, `pathSegment.ts` (`encodePathSegment`),
  `locatorValue.ts`. `credentials/CoolifyApi.credentials.ts` — `coolifyApi`, test
  `GET /team`.
- `package.json` — **no `test` script and no `typecheck` script** (despite `AGENTS.md`'s
  command table). Verify gates from `package.json` itself on every audit.

## Source-of-truth hierarchy

Highest first; a lower source never overrides a higher one.

1. **Upstream Coolify OpenAPI specification** (`openapi.yaml`) at a pinned release tag —
   machine-readable, but routinely disagrees with the implementation (see below).
2. **Upstream Coolify source at the same tag** — `routes/api.php`,
   `app/Http/Controllers/Api/*`, models, `bootstrap/helpers/api.php`. Truth for what is
   _accepted_ and validated.
3. **Published Coolify docs** (`coolify.io/docs/api/...`) — auth, rate limits, errors.
4. **The working tree** — descriptions, field contracts, builders, registries, dispatch,
   transport, errors.
5. **`.serena/memories/*`** — orientation only; may lag (and does: see D2).
6. **Search snippets, third-party examples, AI output, assumptions** — never
   authoritative.

Spec vs implementation is a first-class finding: record both sides as **UNRESOLVED**
rather than picking one, and when the node sends a field the spec doesn't publish, say
whether the node over-sends or the spec is incomplete — when provable. Always pin the
version: “checked against Coolify `v4.4.6` OpenAPI on 2026-12-13” is a fact; “the API
says” is not.

## Per-operation verification matrix

For every operation, verify each cell against the hierarchy above (full worksheet in
[`references/verification-matrix.md`](references/verification-matrix.md)):

- HTTP method and exact path relative to the credential base URL (never `/api/v1` in a
  builder path); path params via `encodePathSegment`; query/body keys; required headers.
- Required vs optional; enums; types; defaults; constraints (length/range/regex/base64/cron).
- Response shape and status codes; auth/ability/team scope; pagination/filtering/sorting;
  sync vs queued; version-specific behaviour; side effects and `retrySafety` for mutations.

## Trace every operation through twelve layers

| #   | Layer                        | Inspect                                                                                                                              | Inconsistency signal                                                                               |
| --- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| 1   | Resource/operation selectors | `resource` options, `resourceRequestBuilders`/`resourceLabels` (`Coolify.node.ts`); `operation` options (`<Resource>Description.ts`) | operation shown without a registry key; label not singular/title-cased; `noDataExpression` missing |
| 2   | Editor fields                | field objects in `<Resource>Description.ts` + sibling modules                                                                        | field shown but never sent, or sent but never shown; missing `displayOptions.show` keys            |
| 3   | Display conditions           | `displayOptions.show`, `loadOptionsDependsOn`, locator modes, grouping                                                               | visible for the wrong operation; dependency naming a collection path instead of the root name      |
| 4   | Input validation             | `require<Resource>Uuid`, readers in `parameters.ts`, `*Fields.ts`                                                                    | required id enforced only by the API; empty string sent; wrong regex/range                         |
| 5   | Request builder              | `requests/<resource>/<operation>.ts`                                                                                                 | wrong method/path; `/api/v1` in path; raw path interpolation; invented defaults                    |
| 6   | Field contract               | `*Fields.ts` (`buildCreate<Resource>Body` / `buildUpdate<Resource>Body`)                                                             | editor field missing from contract or vice versa; create/update semantics swapped                  |
| 7   | Exports/registration         | `requests/<resource>/index.ts`, `requests/index.ts`, `resourceRequestBuilders`                                                       | registry key ≠ operation value; exported but not registered, or vice versa                         |
| 8   | Execution dispatch           | `Coolify.execute()`, `withOperationCollectionFallback`                                                                               | wrong builder mapped; resource missing from a map; collection-list omission                        |
| 9   | Transport/auth               | `shared/apiRequest.ts`, `credentials/CoolifyApi.credentials.ts`                                                                      | call bypassing `coolifyApiRequest`; builder reading credentials; token logged                      |
| 10  | Response handling            | `execute()` return path, `returnJsonArray`, search results                                                                           | response reshaped; array/object mishandled; picker returning name instead of uuid (or vice versa)  |
| 11  | Errors/retry/pagination      | `shared/rateLimit.ts`, `asNodeError`, `fetchAuditEvents`                                                                             | write `'safe'` without proof; paginated endpoint unpaginated or vice versa; unbounded loop         |
| 12  | Docs/tests/CI                | `resources/<RESOURCE>.md`, root docs, `.serena/memories`, `.github/workflows/ci.yml`                                                  | counts/labels/behaviour disagree; broken links; claiming nonexistent coverage; gate not run       |

## Universal verification checklist

Run every group for every resource; the expanded, checkable version is in
[`references/verification-matrix.md`](references/verification-matrix.md). In short:
contract (method/path/keys/enums/defaults/constraints vs the pinned upstream);
UI ↔ request consistency (every shown field sent, every sent element shown, both
`displayOptions` keys, `required` exactly where the API requires); field contract
(defined once in `*Fields.ts`; unset optionals omitted; boolean API-default rule;
update = three-state, never create defaults; destructive effects explicit);
retry safety (reads safe by default, writes `safe` only with proof a repeat is
side-effect-free, a `429` proves nothing); pagination only where the endpoint
paginates (`auditEvent:list` today), bounded and sequential; locators (correct value
kind, root-relative dependencies, `{ results: [] }` when unset, via
`coolifyApiRequest`); n8n v1/v2 (both collection-fallback lists agree, conditions
root-relative, `@version` untouched); errors (only `NodeApiError` /
`NodeOperationError` with `{ itemIndex }`, `continueOnFail()` honoured); security
(token never read/logged/echoed/committed); gates (`pnpm run lint` + `pnpm run
build` run, Prettier scoped to touched files, anything not run reported as
**not run**); docs/compatibility (counts/labels/defaults match code, no silent
renames); every resource has a verified reference under `resources/`, README inventory
and links match the implementation, and universal root guides point to references when
they cover related setup or workflow details. Resource implementation must leave
`CHANGELOG.md` unchanged; release automation owns generated entries.

## Connector-assisted methodology (incl. sequential thinking)

Pick one server per job; add a second only when it adds information. Cross-check —
never ask another agent “is it correct?” instead of reading code and contract.
Recipes: [`references/mcp-methodology.md`](references/mcp-methodology.md).

- **Sequential thinking** — structure the audit (inventory → contract → trace → gates →
  report), one thought per phase, explicit revisions when evidence contradicts an
  assumption. Never a substitute for reading sources.
- **Serena** — symbols/references/diagnostics, memories for orientation only. **fff** —
  indexed content/file search; results are pointers, not proof. **GitHub** — upstream
  `coollabsio/coolify` at a pinned tag; this repo's issues/PRs. **Exa/Firecrawl** —
  docs discovery/extraction. **Context7** — `n8n-workflow` API. **Playwright** — only
  real-browser UI checks. **Context-mode** — only bulky-payload aggregation.

Tool availability is session-dependent: discover namespaces with Code Mode `search()`
before relying on them; fall back to native tools (`rg`, `fd`, shell `git`, reads) when
absent, and record which path you used.

## Audit procedure

1. **Identify** the resource; enumerate operations from selector and registry, then
   reconcile those counts with `resources/<RESOURCE>.md` and the README inventory.
2. **Inspect the tree**: `git status`, `git diff`, recent `git log`, branch + commit.
3. **Establish the baseline** from [`references/codebase-baseline.md`](references/codebase-baseline.md)
   and the actual code — re-derive counts, never copy them from a memory.
4. **Research every operation** against the pinned contract (OpenAPI + controller, same
   tag).
5. **Build a contract → code mapping**: one row per operation (method, path, qs, body,
   required, retry safety, response) → builder file/symbol.
6. **Trace every operation** through the twelve layers.
7. **Compare** with an equivalent resource to separate legitimate differences (e.g.
   `cloudToken`'s plain `uuid`) from defects.
8. **Audit UI behaviour**: display options, requiredness, defaults, locators, v1/v2
   collection fallback.
9. **Inspect types, edge cases, errors, retry safety, pagination, security**.
10. **Review tests/coverage**: record the absence of a suite; fabricate none.
11. **Run the gates**: `pnpm run lint`, `pnpm run build`; optional Prettier check scoped
    to touched files. Report real output.
12. **Review docs and the final diff** — the audit itself must have changed nothing.
13. **Produce the report** using the template below.

### End-to-end verification tiers

- **Tier 1 — static trace (default):** every operation through all twelve layers against
  the pinned contract. This is what “fully verified” means for a read-only audit.
- **Tier 2 — compiled-output checks:** lint/build, plus exercising a compiled builder
  where its behaviour is in doubt and comparing method/path/qs/body to the contract.
  Still no live calls.
- **Tier 3 — live instance (explicit authorization only):** a credentialed instance, a
  written list of exact mutations/deletions, and cleanup. Never a side effect of an
  audit.

## Defect patterns to look for

Investigation prompts, not conclusions. Full list with repo examples in
[`references/defect-patterns.md`](references/defect-patterns.md):

- **D1 — Selector/registry/dispatch drift.** Option without a registry key, or key
  without an option.
- **D2 — Documentation/memory drift.** Docs describing resources/counts the code lacks
  (the five-resource memory is the standing example).
- **D3 — Retry-safety overclaim.** Write marked `'safe'` without proof; or a `429`
  treated as proof of repeatability.
- **D4 — Boolean API-default inversion.** API-default-`true` boolean shown off and never
  sent, so it cannot be turned off.
- **D5 — Collection-fallback list omission.** Grouping resource missing from
  `groupOptionalParameters` or `withOperationCollectionFallback`.
- **D6 — Pagination leakage.** `returnAll`/`limit` invented for a raw-array list, or
  `auditEvent:list` left unpaginated.
- **D7 — Identity-parameter naming drift.** `cloudToken`'s plain `uuid` vs the
  `<resource>Uuid` convention.
- **D8 — `/api/v1` or raw segments in builder paths.** Paths are base-relative; user
  values go through `encodePathSegment`.
- **D9 — Transport bypass.** Any `httpRequest` outside `shared/apiRequest.ts`, or a
  builder reading credentials.
- **D10 — “Lint/build green ⇒ correct.”** CI is lint + build only; no `test`/`typecheck`
  script exists. Report gates honestly.
- **D11 — Spec/controller disagreement silently resolved.** Record both sides as
  UNRESOLVED.
- **D12 — Locator value-kind mismatch.** Picker returning a name where a uuid is
  expected, or a dependency read from the wrong root.

## Reporting format

One block per finding:

```text
Severity:      blocker | high | medium | low | info
Category:      confirmed defect | potential defect | unverified behaviour | accepted limitation
Resource/op:   <resource>:<operation>  (or "cross-cutting")
Location:      <exact path> — <symbol>  (line where useful)
Evidence:      <what you read/fetched; the source and its version tag/date>
Expected:      <the authoritative contract, with the source>
Observed:      <what the code does>
Impact:        <runtime effect on a workflow>
Correction:    <minimal recommended change>  (do NOT apply in a read-only audit)
Verification:  VERIFIED | INFERRED | UNRESOLVED | UNVERIFIED
```

Rules: cite file + symbol per code claim, source + version per API claim; state what
you did **not** verify; never “no issues” without naming what was inspected and ran;
not-run is reported as **not run** with the reason. Rubric and worked example in
[`references/evidence-and-reporting.md`](references/evidence-and-reporting.md).

## Reference files

| File                                                                           | Read it for                                                |
| ------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| [`references/codebase-baseline.md`](references/codebase-baseline.md)           | Exact tree, counts, symbols, operation sets, gate reality. |
| [`references/verification-matrix.md`](references/verification-matrix.md)       | Per-operation worksheet and expanded checklist.            |
| [`references/evidence-and-reporting.md`](references/evidence-and-reporting.md) | Labels, severity, report template, claim rules.            |
| [`references/defect-patterns.md`](references/defect-patterns.md)               | Coolify defect classes with verified repo examples.        |
| [`references/mcp-methodology.md`](references/mcp-methodology.md)               | Connector-by-connector usage, discovery, fallbacks.        |

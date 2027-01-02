---
name: coolify-resource-implementation
description: "Use when implementing, extending, completing or repairing a Coolify resource or operation in n8n-nodes-coolify — adding a new resource, a new operation to an existing one, creating request builders, field contracts, editor descriptions, search/locator support, or the registration and dispatch wiring — from a verified Coolify API contract through to lint/build/typecheck clean code. Trigger whenever the user asks to add, build, implement, wire up or finish Coolify API support in this node. Write-mode: follows AGENTS.md's investigate → plan → explicit approval → implement → verify → report gate, and never ships an endpoint or field that is not verified against the upstream contract."
---

# Coolify Resource Implementation

The write-mode counterpart of `coolify-resource-verification`: that skill proves an
existing resource is correct end to end; this one builds a new resource or operation
from a verified Coolify API contract, and leaves it lint/build/typecheck clean.

The repository's `AGENTS.md` is the **binding rulebook**: mandatory workflow
(investigate → plan → explicit approval → implement only the approved scope → verify →
report), Serena-first navigation, MCP routing, code conventions, the n8n lint rules, the
retry/rate-limit semantics, and the security invariants. This skill supplements it for
implementation only; it never overrides the approval gate. If the two conflict,
`AGENTS.md` wins.

## Working mode

Implementation is **write-mode but approval-gated**:

1. **Investigate (read-only)** — no edits until the plan is approved. Read the tree, the
   upstream contract, and a comparable resource's files first.
2. **Plan — concise and evidence-based** — what you found (file + symbol), what will
   change, which files, how it will be verified, open questions. Every Coolify endpoint,
   field, header or accepted value you propose must be backed by evidence: this repo's
   verified contracts, the upstream OpenAPI at a pinned tag, or the official docs.
3. **Stop and wait for explicit approval.** Silence, a pending tool call, or your own
   draft is not approval. An ambiguous request is asked about, never assumed.
4. **Implement only the approved scope** — no opportunistic refactors, renames,
   reformatting or dependency bumps. The resource reference and applicable universal root
   documentation described below are required deliverables, not extra scope. If the plan
   turns out wrong mid-flight, stop and report.
5. **Verify** — run the checks the changed area requires (see "Finish with evidence"),
   inspect the diff.
6. **Report** — files changed, behavioural changes, commands actually executed with real
   results, and remaining risks. A check you did not run is **not run**, never "passed".

## Verification standards (binding)

1. A green `pnpm run lint` / `pnpm run build` / `pnpm run typecheck` proves types and
   style, **never** API correctness. The request contract itself must be checked against
   the verified Coolify contract (method, path, qs, body keys, field set).
2. Following a convention proves consistency, **not** correctness — a wrong-but-
   consistent builder passes every convention check.
3. Establish the intended endpoint contract from the upstream Coolify OpenAPI at a
   pinned release tag (plus the controller at the same tag when the spec is ambiguous),
   or from the official docs when the OpenAPI is not available. Never infer an API field
   from a controller behaviour, from another resource, or from the node's own builder.
4. Verify **every operation individually**; two operations of one resource rarely share
   a contract (creation variants, partial updates and plain reads differ).
5. Never invent an endpoint, parameter, header, accepted value, type, default, response
   shape, status code or permission model. If a detail cannot be verified, state the gap
   in the plan and do not implement it.
6. Never claim a command ran unless it actually ran. Report the rest as **not run**.
7. Separate **confirmed gap**, **unverified contract area**, and **accepted limitation**
   in the plan and the final report.
8. Prefer evidence: path, symbol, line, upstream tag/URL.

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

Reconcile on every implementation: `action:` entries in a description file must equal
keys in its `<resource>RequestBuilders` registry, and the resource must appear in
`resourceRequestBuilders`, `resourceLabels`, `nodeProperties` and (when it groups
optional fields) **both** the `groupOptionalParameters` union and the
`withOperationCollectionFallback` list. No test enforces this; a single drift is a
defect (see D1, D5). Never trust counts in memories/docs — re-derive them from the tree.

Full tree, symbols, transport invariants and gate reality:
[`references/codebase-baseline.md`](references/codebase-baseline.md).
Per-layer build map and what to add at each layer:
[`references/implementation-map.md`](references/implementation-map.md).

## Source-of-truth hierarchy

Highest first; a lower source never overrides a higher one.

1. **Upstream Coolify OpenAPI specification** (`openapi.yaml`) at a pinned release tag
   (`coollabsio/coolify`, e.g. `v4.4.6`) — the published contract: paths, params,
   requiredness, enums, defaults, responses, status codes. Pin the tag; never "latest".
2. **Upstream Coolify source at the same tag** — `routes/api.php`,
   `app/Http/Controllers/Api/*`, models, `bootstrap/helpers/api.php`. Truth for what is
   _accepted_ and validated (e.g. "dockerfile must be base64", "creation answers 201
   `{uuid, domains}`").
3. **Published Coolify docs** (`coolify.io/docs/api/...`) — auth, rate limits, errors.
4. **The working tree** — existing verified contracts (`requests/<resource>/*Fields.ts`,
   builders), `AGENTS.md`, this skill's references.
5. **`.serena/memories/*`** — orientation only; may lag the tree (re-derive counts and
   symbols, never copy them).
6. **Search snippets, third-party examples, AI output, assumptions** — never
   authoritative.

When the spec and the controller disagree, record both sides in the plan (and later in
the verification report) as **UNRESOLVED** rather than silently picking one: controller
wins for "what is accepted", spec wins for "what is published" — a field the node sends
that the spec does not publish is a finding either way. Always pin the version: "checked
against Coolify `v4.4.6` OpenAPI on 2026-12-19" is a fact; "the API says" is not.

## The complete implementation path

Every new resource/operation is built through the same layered chain. The exact file-by-
file checklist is in [`references/new-resource-checklist.md`](references/new-resource-checklist.md);
the per-layer map (what to add, what can break) is in
[`references/implementation-map.md`](references/implementation-map.md). In short:

1. **Contract** — record method, relative path (no `/api/v1`, no leading slash), path/
   query/body parameters, requiredness, enums, API defaults, constraints, response shape,
   destructive effects, retry safety, and whether the endpoint paginates.
2. **Field contract** (`requests/<resource>/<resource>Fields.ts`) — one definition per
   body field that renders the editor **and** builds the body (`buildCreate<Resource>Body`
   / `buildUpdate<Resource>Body`). A field can never be shown without being sent, nor sent
   without being shown.
3. **Parameter helpers** (`requests/<resource>/parameters.ts`) — `require<Resource>Uuid`
   via `locatorValue` + `encodePathSegment`, plus any shared validation
   (`requireEnvironmentVariableKey`, patterns, ranges).
4. **Builders** (`requests/<resource>/<operation>.ts`) — pure `CoolifyRequestBuilder`
   functions returning `{ method, path, qs?, body?, retrySafety? }`; never touch the
   transport or credentials.
5. **Registry + barrel** — `<resource>RequestBuilders` in `requests/<resource>/index.ts`;
   re-export from `requests/index.ts`.
6. **Editor description** (`descriptions/<Resource>/<Resource>Description.ts`) — operation
   selector (`action`, `noDataExpression: true`) + operation fields with
   `displayOptions.show` naming both `resource` and `operation`; wrapped by
   `groupOptionalParameters` when it has optional fields.
7. **Search/locators** (`searchFunctions/index.ts`) — `search<Resource>s` when other
   resources reference it; wire into `methods.listSearch`; dependent pickers read the
   root parameter and return `{ results: [] }` when unset.
8. **Dispatch wiring** (`Coolify.node.ts`) — resource option in the `resource` selector,
   `...<resource>Fields` in `nodeProperties`, registry in `resourceRequestBuilders`,
   label in `resourceLabels`, search functions in `methods`.
9. **Collection fallback lists** — when the resource groups optional fields, add it to
   **both** `groupOptionalParameters` (`descriptions/parameterCollections.ts`) and the
   hardcoded list in `withOperationCollectionFallback`
   (`shared/parameterResolution.ts`), plus a label in `COLLECTION_LABELS`.
10. **Special execution** — only when the verified contract requires it (pagination like
    `auditEvent:list`'s `fetchAuditEvents`; explicit `retrySafety: 'safe'` only with
    proof a repeat is side-effect-free).
11. **Resource documentation** — create or update `resources/<RESOURCE>.md` for every
    resource implementation change. Document only verified operations, parameters,
    constraints, permissions, compatibility, and relevant API routes. Update the README
    resource table, operation count, and link. Update other universal root guides
    (`GETTING-STARTED.md`, `AUTHENTICATION.md`, `EXAMPLES.md`, or `TROUBLESHOOTING.md`)
    only when shared setup, authentication, workflow, or troubleshooting guidance changes.
    Keep detailed operation behavior in the resource page and avoid duplication. Validate
    every changed Markdown link. **Do not create or update `CHANGELOG.md`** for a resource
    or operation implementation; the release pipeline owns generated changelog entries.

Preserve the project invariants (details in
[`references/contracts-and-patterns.md`](references/contracts-and-patterns.md)):

- A builder describes a `CoolifyRequest`; it does not read credentials or call HTTP. All
  API traffic goes through `coolifyApiRequest`.
- Paths are relative to the credential base URL and never contain `/api/v1`; user values
  go through `encodePathSegment`.
- Optional values follow the omission rules: never an empty string, empty list or
  invented default; a boolean whose **API default is `true`** carries that default and is
  sent when switched **off**; update operations are three-state (`'unchanged'`), never
  create defaults.
- A mutation is `unsafe` to retry unless repeatability is verified (today the only
  `'safe'` write is `application:stop`).
- The resource description lists only implemented operations; operation values equal
  registry keys.
- Destructive operations state their effect, carry a `notice`, and make data removal an
  explicit toggle — never the side effect of an empty input.
- Locator pickers go through `coolifyApiRequest`; `loadOptionsDependsOn` names root
  parameters, never a collection path.
- Version 1 and 2 both work: the collection fallback keeps flat v1 parameters resolving,
  and `@version` rewriting in `groupOptionalParameters` is never hand-edited away.

## Connector-assisted methodology (incl. sequential thinking)

Pick one server per job; add a second only when it adds information. Recipes:
[`references/mcp-methodology.md`](references/mcp-methodology.md).

- **Sequential thinking** — structure the work (contract → plan → implement → verify →
  report), one thought per phase, explicit revisions when evidence contradicts an
  assumption. Never a substitute for reading sources.
- **Serena** — symbols/references/diagnostics, memories for orientation only. **fff** —
  indexed content/file search; results are pointers, not proof. **git** — local status/
  diff/log. **GitHub** — upstream `coollabsio/coolify` at a pinned tag (OpenAPI +
  controllers), this repo's issues/PRs. **Exa/Firecrawl** — docs discovery/extraction.
  **Context7** — `n8n-workflow` API. **Playwright** — only real-browser UI checks.
  **Context-mode** — only bulky-payload aggregation.

Tool availability is session-dependent: discover namespaces with Code Mode `search()`
before relying on them; fall back to native tools (`rg`, `fd`, shell `git`, reads) when
absent, and record which path you used.

## Finish with evidence

1. Compare each built request's method, path, query keys, and body keys with the verified
   contract — run a compiled builder where behaviour is in doubt and diff the result.
2. Compare the rendered description fields with the fields the builder reads and sends;
   confirm no field leaks into another operation.
3. Reconcile the description's operation values with the registry keys (all three counts:
   description options, registry keys, dispatch entries).
4. Confirm the field contract's property set equals the endpoint's property set in
   `openapi.yaml` — a missing or extra field is a defect.
5. Run the gates: `pnpm run typecheck`, `pnpm run lint`, `pnpm run build` (commands from
   `AGENTS.md` §5); Prettier check scoped to changed files only. Report real output.
6. Confirm `resources/<RESOURCE>.md` matches the implementation and README inventory;
   validate links from the README and any universal root guides updated. Confirm
   `CHANGELOG.md` is unchanged.
7. Inspect `git diff` / `git status` — only the approved files changed.
8. Report files changed, behavioural changes, commands with real results, and remaining
   risks or open questions.

There is no test suite and no `test` script in this package; do not add a framework for
a resource change, and never claim tests passed.

## Defect patterns to avoid

These are the ways a new implementation most often goes wrong. Full list with repo
evidence: [`references/defect-patterns.md`](references/defect-patterns.md).

- **D1 — Description/registry/dispatch drift.** Option without a registry key throws
  "…is not implemented yet"; a registry key without an option is dead code.
- **D2 — Contract invented from the controller or another resource.** Adding a field the
  published spec does not list, or a default the API does not apply.
- **D3 — Retry-safety overclaim.** A write marked `'safe'` without proof a repeat is
  side-effect-free; a `429` proves nothing.
- **D4 — Boolean API-default inversion.** An API-default-`true` boolean shown off and
  never sent, so it can never be turned off.
- **D5 — Collection-fallback lists that must agree.** A grouping resource missing from
  `groupOptionalParameters` or `withOperationCollectionFallback` silently loses optional
  fields in v1 or v2.
- **D6 — Pagination invented or missing.** `returnAll`/`limit` added to a raw-array list,
  or a paginated endpoint left unpaginated.
- **D7 — Identity-parameter naming drift.** A resource naming its id plain `uuid` instead
  of `<resource>Uuid` breaks shared validators and risks parameter collisions.
- **D8 — `/api/v1` or raw segments in builder paths.** Paths are base-relative; user
  values go through `encodePathSegment`.
- **D9 — Transport bypass.** Any `httpRequest` outside `shared/apiRequest.ts`, or a
  builder reading credentials.
- **D10 — "Lint/build green ⇒ correct."** CI proves types and style, not the contract;
  there is no test suite, so a compiled builder diff is the real check.
- **D11 — Spec/controller disagreement silently resolved.** Record both sides as
  UNRESOLVED.
- **D12 — Locator value-kind mismatch.** Picker returning a name where a uuid is
  expected, or a dependency read from the wrong root.

## Reporting format

After an approved implementation, report:

```text
Files changed:      <path> — <one-line behavioural change>
Request contract:   <method> <path> — <qs/body keys> vs <pinned contract source>
Field contract:     <field set> == <endpoint property set in openapi.yaml>
Commands executed:  pnpm run typecheck → <real output>
                    pnpm run lint → <real output>
                    pnpm run build → <real output>
Not executed:       <command> → <why>
Diff reviewed:      <what you checked>
Open questions:     <risks, assumptions, follow-ups>
```

Rules: cite file + symbol per code claim, source + version tag per API claim; state what
you did **not** verify; never "all green" without naming what was inspected and ran.
Rubric and claim rules: [`references/contracts-and-patterns.md`](references/contracts-and-patterns.md).

## Reference files

| File                                                                           | Read it for                                                                     |
| ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------- |
| [`references/new-resource-checklist.md`](references/new-resource-checklist.md) | Ordered file-by-file workflow for a new resource or operation.                  |
| [`references/codebase-baseline.md`](references/codebase-baseline.md)           | Exact tree, counts, symbols, transport invariants, gate reality.                |
| [`references/implementation-map.md`](references/implementation-map.md)         | Per-layer build map: what to add at each layer, what can break.                 |
| [`references/contracts-and-patterns.md`](references/contracts-and-patterns.md) | Field contract, optional-field semantics, retry safety, v1/v2, reporting rules. |
| [`references/defect-patterns.md`](references/defect-patterns.md)               | Implementation defect classes with verified repo examples.                      |
| [`references/mcp-methodology.md`](references/mcp-methodology.md)               | Connector-by-connector usage, discovery, fallbacks.                             |

Related skills: `coolify-resource-verification` (the read-only counterpart),
`coolify-release-pipeline` (what happens after the code ships).

# Defect Patterns and Regression Risks

Each pattern is a **general rule** followed by a **verified instance** from this repo
(where one exists) and an **audit rule**. Treat the instance as evidence of the shape,
not as the only possible occurrence.

## D1 — Description / registry / dispatch drift

**General.** The operation options in the description, the keys of the
`<resource>RequestBuilders` registry, and the dispatch wiring in `Coolify.node.ts` are
three separate lists. They must agree exactly.

**Verified instance.** At `master` (`de20782`) they reconcile: 82 `action:` entries
across the seven description files equal the 82 registry keys (42 application,
17 database, 6 cloudToken, 6 destination, 5 cloudInitScript, 5 deployment,
1 auditEvent). Re-derive this on every audit; do not inherit the number.

**Audit rule.** Reconcile three counts per resource. An option without a registry key
throws “…is not implemented yet” at runtime; a registry key without an option is dead
code; a resource missing from `resourceLabels` degrades the not-implemented message.

## D2 — Documentation/memory drift ahead of (or behind) the code

**General.** Docs and memories can describe resources that are not in the tree under
audit, or omit ones that are. The omission direction is the dangerous one: unverified
surface area.

**Verified instance.** `.serena/memories/coolify-resource-verification-playbook.md` §1
describes five resources / 71 operations and states the tree has no Deployment code.
The working tree at `de20782` has seven resources / 82 operations, including
`deployment` (5 operations) and `destination` (6). `AGENTS.md`'s command table likewise
lists a `pnpm run typecheck` script that `package.json` does not define.

**Audit rule.** Verify the resource inventory from the tree under audit, never from a
memory or the README. Record drift as a docs finding (usually low/info for memories,
higher when the stale text is an audit procedure someone will follow), and state which
source you treated as authoritative and why.

## D3 — Retry-safety overclaim on a write

**General.** A `429` is not proof a write is repeatable — Coolify also answers `429`
when a deployment queue or an upstream provider is busy. Only `GET`/`HEAD`/`OPTIONS`
are safe by default; a write may be marked `retrySafety: 'safe'` only when repetition
is provably free of side effects.

**Verified instance.** Grep-verified at `de20782`: the only `'safe'` write is
`application:stop` (`requests/application/stop.ts`, explicit `retrySafety: 'safe'`).
Explicit `'unsafe'` appears on `application:delete`, `destination:delete`,
`cloudInitScript:delete`, `deployment:deploy` and `deployment:cancel` — defensive,
since the method default is already unsafe.

**Audit rule.** Grep every builder for `retrySafety`. Any `'safe'` on a non-read needs
a proof (endpoint semantics: stopping an already-stopped application is the archetype).
Any new mutation relying on the default is correct — do not flag the absence of an
explicit `'unsafe'` as a defect.

## D4 — Boolean API-default inversion

**General.** A boolean whose API default is `true` must be shown defaulted-on and sent
when switched **off**, or the user can never turn the feature off. A boolean whose API
default is `false` is sent when switched on. Confusing the two silently flips
behaviour.

**Verified instance.** The field-contract pattern records the API default per field
(`apiDefault` on the Application field specs in
`requests/application/applicationFields.ts`, with the send rule
`value === true || spec.apiDefault === true ? value : undefined`).

**Audit rule.** For every boolean, check the pinned contract's default and the
contract's recorded `apiDefault`. Grep `apiDefault` per resource: a resource whose
booleans carry no recorded default is a potential-defect candidate, not proof — verify
one field against the upstream spec before generalising.

## D5 — Collection-fallback lists that must agree

**General.** The v1/v2 optional-parameter machinery keys off two separate hardcoded
resource lists. A grouping resource must appear in **both**, or v1 workflows or v2
collections silently lose their optional fields.

**Verified instance.** `groupOptionalParameters(properties, resource)` in
`descriptions/parameterCollections.ts` takes the union
`'application' | 'database' | 'cloudInitScript' | 'auditEvent' | 'deployment' |
'destination'`, and `withOperationCollectionFallback`
(`shared/parameterResolution.ts`) checks the same six-resource list inline.
`cloudToken` is in neither — by design, because all its fields are required and it has
no optional collection.

**Audit rule.** When a resource groups optional fields, confirm it is in both lists.
Distinguish “excluded because it must be” (`cloudToken`) from “forgotten”. Also check
the collection-label lookup: labels keyed by operation alone collide across resources
(`update`, `list`, `getLogs` repeat) — benign while labels are generic, a defect the
moment two resources need different labels for the same operation name.

## D6 — Pagination invented, or pagination missing

**General.** Pagination is endpoint-specific. Adding `returnAll`/`limit` to a raw-array
list invents UI the contract doesn't support; leaving a paginated endpoint unpaginated
truncates data silently.

**Verified instance.** `auditEvent:list` is the only paginated endpoint:
`fetchAuditEvents` in `Coolify.node.ts` pages sequentially with named constants
(page size, default limit, page cap), dedupes, and validates metadata. The
`database`, `cloudInitScript`, `cloudToken` and `destination` list endpoints return raw
arrays and expose no pagination fields.

**Audit rule.** Confirm the envelope from the pinned contract before judging. For
`auditEvent:list`, verify: bounded loop, sequential requests, termination on
exhaustion/repetition, limit honoured exactly, loud failure on cap overflow. For every
other list, verify no pagination fields were invented.

## D7 — Identity-parameter naming drift

**General.** A resource that names its identifier differently from the
`<resource><Thing>Uuid` locator convention breaks shared validators and risks parameter
collisions when fields are reused across operations.

**Verified instance.** `cloudToken` names its id parameter plain `uuid` (a `string`
field, e.g. `descriptions/CloudToken/CloudTokenDescription.ts` `name: 'uuid'` at
multiple operations), unlike the `<resource>Uuid` resource-locator convention used by
`application`, `database`, `cloudInitScript`, `deployment` and `destination`.

**Audit rule.** Compare each resource's identifier parameter against the convention and
against what its builder actually reads (`getNodeParameter` string must match the
description `name` exactly). Flag drift as low unless it causes a wrong read — then it
is a confirmed functional defect. Never “normalise” a name in an audit; it is a
breaking change for saved workflows.

## D8 — `/api/v1` in builder paths, or raw path interpolation

**General.** Builder paths are relative to the credential base URL
(`https://app.coolify.io/api/v1` by default). A path containing `/api/v1` double-prefixes
at runtime; a raw-interpolated user value allows malformed URLs or path traversal.

**Verified instance.** The invariant is documented in `requests/types.ts`
(“The path is relative to the base URL of the credential”). The shared helper is
`encodePathSegment` (`shared/pathSegment.ts`, a thin `encodeURIComponent` wrapper).

**Audit rule.** Grep all builders for `/api/v1` in a `path:` value and classify every
interpolated segment: encoded via `encodePathSegment`, or a validated uuid. Flag
anything else.

## D9 — Transport bypass

**General.** Authentication, request shaping, retry policy and the error surface exist
exactly once, in `coolifyApiRequest`. Any direct `helpers.httpRequest` (or a builder
reading credentials) forks that contract — usually losing retry safety or error shape.

**Verified instance.** `coolifyApiRequest` (`shared/apiRequest.ts`) defaults
`retrySafety` from the method, sets `returnFullResponse: true` /
`ignoreHttpStatusErrors: true` deliberately so rate-limit headers reach `rateLimit.ts`,
and builds the n8n-shaped error preserving status, message and body.

**Audit rule.** Grep the whole `nodes/` tree for `httpRequest` outside
`shared/apiRequest.ts` and for credential access outside the credential module. Any hit
outside the transport is at least a potential defect; check whether it also loses
authentication or retry policy before rating severity.

## D10 — “Lint/build green ⇒ correct”, and phantom gates

**General.** CI proves types and style, not the API contract. Worse, a gate can be
invoked in prose that does not exist in `package.json` at all.

**Verified instance.** `package.json` scripts are `build`, `build:watch`, `dev`,
`lint`, `lint:fix`, `release`, `release:local`, `prepublishOnly`, `changelog` — no
`test`, no `typecheck`. `.github/workflows/ci.yml` runs install → lint → build only.
`AGENTS.md` §6 nevertheless lists `pnpm run typecheck` as a gate.

**Audit rule.** Report gates from `package.json`/CI, run `pnpm run lint` and
`pnpm run build` for real, and state plainly that no test suite exists. Never write
“tests pass” or “typecheck pass” for this package.

## D11 — Spec/controller disagreement silently resolved

**General.** The upstream OpenAPI routinely disagrees with the controller (missing
`required`, undocumented-but-accepted fields, different status/body). Picking one side
silently either over-sends fields the published contract doesn't list or under-sends
fields the server requires.

**Verified instance.** The verification memory records standing examples (e.g.
`dockerfile` must be base64; creation answers `201 {uuid, domains}`; `POST …/envs`
requires `key` although unpublished). Treat those as leads to re-verify at the pinned
tag, not as settled facts.

**Audit rule.** For each conflict: record OpenAPI value, controller value, what the
node does, mark **UNRESOLVED**, and only then judge. Controller wins for “what is
accepted”; spec wins for “what is published” — a field the node sends that the spec
does not publish is a finding either way.

## D12 — Locator value-kind mismatch and dependency-root errors

**General.** A resource locator picker must return the value kind its consumer expects
(uuid vs name), and `loadOptionsDependsOn` must name root parameters. Reading a parent
uuid from a collection path, or feeding a name into a uuid slot, fails at runtime in
ways lint cannot see.

**Verified instance.** Pickers live in `searchFunctions/index.ts` (wired via
`methods.listSearch` / `methods.loadOptions` in `Coolify.node.ts`) and every one calls
`coolifyApiRequest`; `locatorValue` / `locatorMode` (`shared/locatorValue.ts`) normalise
locator objects vs legacy text values.

**Audit rule.** For each locator field: picker → returned value kind → builder read →
endpoint expectation must form one consistent chain. Dependent pickers (environments
under a project/server, destinations under a server) must return `{ results: [] }` when
the parent is unset, and must read the parent from the same root the description
declares.

## D13 — Destructive-effect leakage through empty inputs

**General.** Destructive effects must be explicit acts. An empty optional input must
never become “delete everything”, and a delete operation must state its effect and
carry a `notice` field.

**Audit rule.** For every delete/remove/cancel operation: read the operation
`description` (effect stated?), the `notice` field (present?), and the builder (is data
removal gated by an explicit toggle/value rather than an empty collection?). Empty
input reaching a destructive endpoint is a high-severity candidate.

## Using these patterns

- Start from the general rule, then look for the repo instance.
- Do not report a pattern as a defect without the expected contract and the observed
  code.
- When a pattern is intentional and documented, classify it as an **accepted
  limitation**.
- When the source is missing, classify as **UNVERIFIED**, not as a defect.

## Related references

- Layers and checklist: [`verification-matrix.md`](verification-matrix.md)
- Reporting template: [`evidence-and-reporting.md`](evidence-and-reporting.md)
- Baseline: [`codebase-baseline.md`](codebase-baseline.md)

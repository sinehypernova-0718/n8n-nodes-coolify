# Defect Patterns and Regression Risks

Each pattern is a **general rule** followed by a **verified instance** from this repo
(where one exists) and an **implementation rule**. Treat the instance as evidence of the
shape, not as the only possible occurrence. These are the ways a new implementation most
often goes wrong — the write-side mirror of the verification skill's defect classes.

## D1 — Description / registry / dispatch drift

**General.** The operation options in the description, the keys of the
`<resource>RequestBuilders` registry, and the dispatch wiring in `Coolify.node.ts` are
three separate lists. They must agree exactly.

**Verified instance.** At `master` they reconcile: 96 `action:` entries across the nine
description files equal the 96 registry keys (42 application, 17 database, 9 dns,
6 cloudToken, 6 destination, 5 cloudInitScript, 5 digitalOcean, 5 deployment,
1 auditEvent). Re-derive this on every implementation; do not inherit the number.

**Implementation rule.** When you add an operation, add it to all three places in the
same change: the operation selector (`action:` entry), the registry
(`requests/<resource>/index.ts`), and any dispatch special-casing. An option without a
registry key throws "…is not implemented yet"; a registry key without an option is dead
code.

## D2 — Contract invented from the controller or another resource

**General.** Adding a field, default, or accepted value that the published spec does not
list — derived from controller behaviour, another resource, or assumption — over-sends
or mis-sends the request.

**Verified instance.** The verification memory records standing spec-vs-controller
examples (e.g. `dockerfile` must be base64, creation answers `201 {uuid, domains}`,
`POST …/envs` requires `key` although unpublished). These are leads to verify at the
pinned tag, not facts to extend beyond it.

**Implementation rule.** For every field you add, confirm it is in the pinned
`openapi.yaml` property set of the endpoint. A field the controller accepts but the
OpenAPI does not publish stays out of the editor. A default you add must be the API's
default, not the editor's convenience.

## D3 — Retry-safety overclaim on a write

**General.** A `429` is not proof a write is repeatable — Coolify also answers `429`
when a deployment queue or an upstream provider is busy. Only `GET`/`HEAD`/`OPTIONS`
are safe by default; a write may be marked `retrySafety: 'safe'` only when repetition
is provably free of side effects.

**Verified instance.** Grep-verified at `master`: the only `'safe'` write is
`application:stop` (`requests/application/stop.ts`). Explicit `'unsafe'` appears on
`application:delete`, `destination:delete`, `cloudInitScript:delete`,
`deployment:deploy` and `deployment:cancel` — defensive, since the method default is
already unsafe.

**Implementation rule.** Never mark a new mutation `'safe'` without endpoint semantics
proving a repeat is a no-op. Leave writes at the default `unsafe`; do not add an
explicit `'unsafe'` where the default already applies unless it documents intent.

## D4 — Boolean API-default inversion

**General.** A boolean whose API default is `true` must be shown defaulted-on and sent
when switched **off**, or the user can never turn the feature off. A boolean whose API
default is `false` is sent when switched on. Confusing the two silently flips
behaviour.

**Verified instance.** The field-contract pattern records the API default per field
(`apiDefault` on the Application field specs, with the send rule
`value === true || spec.apiDefault === true ? value : undefined`). `application:stop`
always sends `docker_cleanup` (API default `true`) so the user can switch it off.

**Implementation rule.** For every boolean field, record the API's default in the
contract and implement the send rule accordingly. Verify against the upstream source,
not by assumption.

## D5 — Collection-fallback lists that must agree

**General.** The v1/v2 optional-parameter machinery keys off two separate hardcoded
resource lists. A grouping resource must appear in **both**, or v1 workflows or v2
collections silently lose their optional fields.

**Verified instance.** `groupOptionalParameters(properties, resource)` in
`descriptions/parameterCollections.ts` takes the union
`'application' | 'database' | 'cloudInitScript' | 'auditEvent' | 'deployment' |
'destination' | 'digitalOcean' | 'dns'`, and `withOperationCollectionFallback`
(`shared/parameterResolution.ts`) checks the same list inline. `cloudToken` is in
neither — by design, because all its fields are required.

**Implementation rule.** When a resource groups optional fields, add its key to **both**
lists, plus a label in `COLLECTION_LABELS`. Distinguish "excluded because it must be"
(`cloudToken`) from "forgotten".

## D6 — Pagination invented, or pagination missing

**General.** Pagination is endpoint-specific. Adding `returnAll`/`limit` to a raw-array
list invents UI the contract doesn't support; leaving a paginated endpoint unpaginated
truncates data silently.

**Verified instance.** `auditEvent:list` is the only paginated endpoint:
`fetchAuditEvents` in `Coolify.node.ts` pages sequentially with named constants. The
other list endpoints return raw arrays and expose no pagination fields.

**Implementation rule.** Confirm the envelope from the pinned contract before adding
`returnAll`/`limit`. For a paginated endpoint, reuse the `fetchAuditEvents`-style
pattern (bounded, sequential, deduped, loud on overflow). For a raw-array list, add no
pagination fields.

## D7 — Identity-parameter naming drift

**General.** A resource that names its identifier differently from the
`<resource>Uuid` locator convention breaks shared validators and risks parameter
collisions when fields are reused across operations.

**Verified instance.** `cloudToken` names its id parameter plain `uuid`, unlike the
`<resource>Uuid` convention used by `application`, `database`, `cloudInitScript`,
`deployment`, `destination`, `digitalOcean` and `dns`.

**Implementation rule.** For every new resource, name its identifier
`<resource>Uuid` and implement `require<Resource>Uuid` in its `parameters.ts`. Never
"normalise" an existing resource's name — that is a breaking change for saved
workflows.

## D8 — `/api/v1` in builder paths, or raw path interpolation

**General.** Builder paths are relative to the credential base URL
(`https://app.coolify.io/api/v1` by default). A path containing `/api/v1` double-prefixes
at runtime; a raw-interpolated user value allows malformed URLs or path traversal.

**Verified instance.** The invariant is documented in `requests/types.ts`
("The path is relative to the base URL of the credential"). The shared helper is
`encodePathSegment` (`shared/pathSegment.ts`).

**Implementation rule.** Grep all builders for `/api/v1` in a `path:` value and classify
every interpolated segment: encoded via `encodePathSegment`, or a validated uuid. Flag
anything else.

## D9 — Transport bypass

**General.** Authentication, request shaping, retry policy and the error surface exist
exactly once, in `coolifyApiRequest`. Any direct `helpers.httpRequest` (or a builder
reading credentials) forks that contract — usually losing retry safety or error shape.

**Verified instance.** `coolifyApiRequest` (`shared/apiRequest.ts`) defaults
`retrySafety` from the method, sets `returnFullResponse: true` /
`ignoreHttpStatusErrors: true` deliberately, and builds the n8n-shaped error preserving
status, message and body.

**Implementation rule.** Grep the whole `nodes/` tree for `httpRequest` outside
`shared/apiRequest.ts` and for credential access outside the credential module. Any hit
outside the transport is at least a potential defect.

## D10 — "Lint/build green ⇒ correct", and phantom gates

**General.** CI proves types and style, not the API contract. Worse, a gate can be
invoked in prose that does not exist in `package.json` at all.

**Verified instance.** `package.json` scripts include `typecheck`, `lint`, `build`; CI
runs install → lint → build only. There is no `test` script. A compiled-builder diff
against the pinned contract is the only way to prove the request shape.

**Implementation rule.** Report gates from `package.json`/CI, run `typecheck`, `lint`
and `build` for real, and state plainly that no test suite exists. Never write "tests
pass" for this package. After changing a builder, run the compiled builder and compare
its method/path/qs/body with the contract.

## D11 — Spec/controller disagreement silently resolved

**General.** The upstream OpenAPI routinely disagrees with the controller (missing
`required`, undocumented-but-accepted fields, different status/body). Picking one side
silently either over-sends fields the published contract doesn't list or under-sends
fields the server requires.

**Verified instance.** The verification memory records standing examples (e.g.
`environment_name`/`environment_uuid` both required in the spec but "at least one" in
the controller; creation answers `201 {uuid, domains}`). Treat those as leads to
re-verify at the pinned tag.

**Implementation rule.** For each conflict: record the OpenAPI value, the controller
value, and what the node will do; mark **UNRESOLVED** in the plan; only then decide.
Controller wins for "what is accepted"; spec wins for "what is published" — a field the
node sends that the spec does not publish is a finding either way.

## D12 — Locator value-kind mismatch and dependency-root errors

**General.** A resource locator picker must return the value kind its consumer expects
(uuid vs name), and `loadOptionsDependsOn` must name root parameters. Reading a parent
uuid from a collection path, or feeding a name into a uuid slot, fails at runtime in
ways lint cannot see.

**Verified instance.** Pickers live in `searchFunctions/index.ts` (wired via
`methods.listSearch` / `methods.loadOptions` in `Coolify.node.ts`) and every one calls
`coolifyApiRequest`. `searchTags` returns `name` as the value (tag endpoints take a
name), while `searchApplications` returns `uuid`. `searchDeployableResources` prefixes
each option with its resource kind because a UUID alone does not say which resource it
addresses.

**Implementation rule.** For each locator field: picker → returned value kind → builder
read → endpoint expectation must form one consistent chain. Dependent pickers must
return `{ results: [] }` when the parent is unset and read the parent from the same
root the description declares.

## D13 — Destructive-effect leakage through empty inputs

**General.** Destructive effects must be explicit acts. An empty optional input must
never become "delete everything", and a delete operation must state its effect and
carry a `notice` field.

**Implementation rule.** For every delete/remove/cancel operation you build: state the
effect in the operation `description`, add the `notice` field, and gate data removal
behind an explicit toggle/value rather than an empty collection. Empty input reaching a
destructive endpoint is a high-severity candidate.

## Using these patterns

- Start from the general rule, then look for the repo instance.
- Do not report a pattern as a defect without the expected contract and the observed
  code.
- When a pattern is intentional and documented, classify it as an **accepted
  limitation**.
- When the source is missing, classify as **UNVERIFIED**, not as a defect.

## Related references

- Baseline: [`codebase-baseline.md`](codebase-baseline.md)
- Layer build map: [`implementation-map.md`](implementation-map.md)
- Contract semantics: [`contracts-and-patterns.md`](contracts-and-patterns.md)
- Ordered checklist: [`new-resource-checklist.md`](new-resource-checklist.md)

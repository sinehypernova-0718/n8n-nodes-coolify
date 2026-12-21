# Contracts and Patterns

The binding semantics of a Coolify node implementation: how a field contract works, the
optional-field rules, retry safety, the v1/v2 collection machinery, and how to report
what you built. `AGENTS.md` is authoritative for conventions; this file is the
implementation-specific reading of them.

## The field contract

A body field is defined **once** in `requests/<resource>/<resource>Fields.ts`, and that
single definition drives both the editor rendering and the request body. A field can
therefore never be shown without being sent, nor sent without being shown.

The contract records per field:

| Key                   | Meaning                                                                           |
| --------------------- | --------------------------------------------------------------------------------- |
| `apiName`             | The name of the field in the Coolify API.                                         |
| `displayName`         | The label of the field in the editor.                                             |
| `type`                | The kind of the editor control (string, boolean, number, options, stringList, …). |
| `description`         | Editor help text (follow the n8n lint description rules — see below).             |
| `defaultValue`        | The default of the editor control.                                                |
| `options`             | The options of an options control.                                                |
| `required`            | Whether the API requires the field for the variants that have it.                 |
| `apiDefault`          | The default of a **boolean** in the Coolify API, when it is `true`.               |
| `secret`              | Whether the value is a secret (password control; never logged).                   |
| `minValue`/`maxValue` | The smallest/largest value the API accepts for a number field.                    |
| `encoding`            | The encoding the API expects (`base64` for `dockerfile`, `custom_labels`, …).     |

Field names in the editor are derived from the API name by
`applicationFieldUiName(apiName)`-style camel-casing (e.g. `project_uuid` →
`projectUuid`). Use the established `field(apiName, displayName, type, description, extra)`
shortcut to keep specs compact.

## Optional-field semantics (binding)

- A field is sent only when the user set it: a text field when it is not empty, a list
  when it has entries, a number when it is a number.
- A **boolean** is sent when it is switched on. A boolean whose **API default is `true`**
  carries that default in the editor (`defaultValue: true`, `apiDefault: true`) and is
  sent when the user switched it **off** — so the user can turn the feature off
  explicitly. Never show an API-default-`true` boolean as off and omit it (D4).
- A field of a `collection` parameter is sent only when the user added the item; an
  untouched collection is absent from the request, and the API applies its own default.
  The control of such a field therefore carries the API default, so an item the user
  adds without touching it holds the value the API would use.
- The **update** operation is the exception: a field it leaves out keeps the current
  value of the resource, not the default of the API, so its booleans and enumerations
  are a **three-state selector** (`'unchanged'` / `'true'` / `'false'`), never create
  defaults.
- Never send an empty string, an empty list, or an invented default to "fill" the body.
- A destructive operation states its effect in the operation description, carries a
  `notice` field, and makes data removal an explicit toggle — never the side effect of
  an empty input.

## Retry safety (binding)

- Reads (`GET`/`HEAD`/`OPTIONS`) are safe by default.
- Every write is `unsafe` unless the builder passes `retrySafety: 'safe'` **and** a
  repeat is provably free of side effects. Today the only safe write is
  `application:stop` (stopping a stopped application is harmless).
- A `429` alone never proves a write is repeatable — Coolify also answers `429` when a
  deployment queue or an upstream provider is busy.
- Retryable failures: HTTP `408`, `429`, `500`, `502`, `503`, `504`; and the classified
  transport error codes. `501` is permanent.
- Wait precedence: `Retry-After` → `X-RateLimit-Reset` → exponential backoff
  (`500 ms × 2^attempt`) plus jitter (≤ `500 ms`), capped at `30 s`; `MAX_RETRIES = 3`
  extra attempts; `MAX_RETRY_AFTER_MS = 60 s`. Retries are never parallel and are
  abortable. The rate limit is never hardcoded.

## Path and URL construction

- `CoolifyRequest.path` is **relative to the credential base URL** and never contains
  `/api/v1` or a leading slash.
- User-provided identifiers become path segments through
  `encodePathSegment(value)` (`shared/pathSegment.ts`, a thin
  `encodeURIComponent` wrapper) — never raw interpolation (D8).
- Required identifiers are read via `require<Resource>Uuid(ctx, itemIndex, purpose)`
  in `requests/<resource>/parameters.ts`, which reads the locator with `locatorValue`,
  throws `NodeOperationError` with `{ itemIndex }` when empty, and encodes the result.

## Request builders

- One file per operation: `requests/<resource>/<operation>.ts`, exporting
  `export async function <verb><Object>Request(this: IExecuteFunctions, itemIndex: number): Promise<CoolifyRequest>`.
- A builder returns a `CoolifyRequest` — `{ method, path, qs?, body?, retrySafety? }` —
  and **never** calls the transport or reads credentials. It only describes the request;
  the node sends it through `coolifyApiRequest`.
- Parameters are read with `this.getNodeParameter(name, itemIndex, default)` (under the
  collection fallback proxy) or via the `read*` helpers from the resource's
  `parameters.ts` / `*Fields.ts`.
- `qs`/`body` are omitted entirely when the endpoint takes none.
- The response is returned as the API sends it. Do not reshape it and do not invent a
  response schema.

## v1/v2 collection machinery

- The node declares `version: [1, 2]`; v2 is the default layout, v1 keeps flat
  parameters for existing workflows.
- `groupOptionalParameters(properties, resource)` in
  `descriptions/parameterCollections.ts`:
  - groups each operation's optional fields into a collection named
    `operationOptionsParameterName(resource, operation)`
    (`<resource><Operation>Options`, e.g. `applicationCreatePublicOptions`) under
    `@version: [2]`;
  - re-emits the original flat fields under `@version: [1]`;
  - rewrites display conditions inside collections: root parameters (`resource`,
    `operation`) become root-relative (`/resource`, `/operation`), sibling references
    stay relative, `@version`/`@tool`/`@feature` are untouched;
  - excludes required fields, `resourceLocator` fields, `notice` fields, and nested
    `collection` parameters from grouping (resource locators become plain string inputs
    in v1);
  - labels the collection from `COLLECTION_LABELS`, falling back to
    "Optional Settings".
- `withOperationCollectionFallback(ctx, nodeProperties)` in
  `shared/parameterResolution.ts` proxies `getNodeParameter` so a builder reads a v2
  collection field when the collection carries it, and falls back to the v1 flat root
  parameter otherwise. The legacy root value is **never** used as a fallback in v2.
- **Two literal lists must agree** (D5): the resource union parameter of
  `groupOptionalParameters` and the hardcoded list inside
  `withOperationCollectionFallback` must both include every resource that groups
  optional fields. `cloudToken` is in neither by design (all its fields are required).
- When you add a resource that groups optional fields, add its key to **both** lists
  and a label to `COLLECTION_LABELS`.

## Resource locators and search functions

- Use `type: 'resourceLocator'` for UUID fields referencing other Coolify resources
  (`projectUuid`, `serverUuid`, `applicationUuid`, `databaseUuid`, …), with modes
  `list` (searchable via a `search<Resource>s` method) and `id` (By UUID).
- Dependent locators declare `loadOptionsDependsOn` with **root** parameter names
  (e.g. `'serverUuid.value'`), never a collection path.
- Search functions live in `searchFunctions/index.ts`, route every call through
  `coolifyApiRequest`, return `{ results: [{ name, value }] }`, and return
  `{ results: [] }` when a parent is unset. A picker returns the value kind the
  consuming builder expects (uuid vs name) — see `searchTags` (returns `name` as value)
  vs `searchApplications` (returns `uuid`).
- Wire pickers through `methods.listSearch` / `methods.loadOptions` in
  `Coolify.node.ts`.

## n8n node lint rules (binding)

`pnpm run lint` runs `eslint-plugin-n8n-nodes-base` and
`@n8n/eslint-plugin-community-nodes`. Non-negotiable highlights:

- Description rules: single-sentence descriptions have **no** final period;
  multi-sentence ones **must**; booleans start with "Whether"; descriptions start
  uppercase; a description must not merely repeat its display name.
- Display names and option names are title-cased (`node-param-display-name-miscased`).
- Five or more options/collection items are alphabetised by name.
- An options parameter's default is one of its options — add an explicit "none" option
  for an unset value.
- A collection default is an object; collection items carry no `required`.
- The resource label is singular; the description file is named
  `<resource>Description.ts` (singular form).
- Every operation option has an `action`.
- Selectors have `noDataExpression: true`.
- `execute()` handles `continueOnFail` and throws only `NodeApiError` /
  `NodeOperationError` with `{ itemIndex }`; a caught error is never re-thrown
  unchanged.
- `no-hardcoded-secrets`: a variable whose name looks like a secret must not be
  assigned a literal — rename the identifier (e.g. `deployKey` → `privateRepository`).

## Reporting rules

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

Rules:

1. Cite file + symbol for every code claim; cite the upstream tag/URL for every API
   claim.
2. State explicitly what you did **not** verify.
3. Never assert "no issues" without naming what you inspected and ran.
4. A check you did not run is **not run** with the reason — never "passed". In
   particular, there is no `test` script; claiming "tests pass" is always false.
5. Distinguish a confirmed gap from an unverified contract area and an accepted
   limitation.
6. Do not propose a rewrite when a minimal correction is enough.
7. Keep the approval gate intact: report after implementing only the approved scope.

## Anti-patterns

- Inventing an endpoint/field/default from the controller or another resource (D2).
- Marking a write `'safe'` without proof (D3).
- Shipped code with an UNRESOLVED spec/controller conflict picked silently (D11).
- Claiming coverage that does not exist (D10).
- Reformatting files the task did not change.
- Editing `@version` rewriting or the collection-fallback lists "by hand" (D5).

## Related references

- Baseline and symbols: [`codebase-baseline.md`](codebase-baseline.md)
- Layer build map: [`implementation-map.md`](implementation-map.md)
- Defect classes: [`defect-patterns.md`](defect-patterns.md)
- Ordered checklist: [`new-resource-checklist.md`](new-resource-checklist.md)

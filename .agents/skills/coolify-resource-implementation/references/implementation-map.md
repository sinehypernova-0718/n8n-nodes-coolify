# Implementation Map

The per-layer build map. For each layer: what to add, the pattern to follow, and what
breaks if it is missed. This is the write-side companion to the verification skill's
twelve-layer trace — every layer you build must be consistent with every other.

## L1 — Resource/operation selectors (`Coolify.node.ts` + `<Resource>Description.ts`)

**Add.** In `Coolify.node.ts`: an option entry in the `resource` selector
(`name` = title-cased label, `value` = lowercase singular), the spread
`...<resource>Fields` in `nodeProperties`, the registry entry in
`resourceRequestBuilders`, and the label in `resourceLabels`. In the description file:
the `operation` selector listing **only implemented operations**, each with a unique
`value`, a `description` and an `action`, plus `noDataExpression: true` on both
selectors.

**Breaks if missed.** An operation shown without a registry key throws "…is not
implemented yet" at runtime; a registry key without an option is dead code; a missing
label degrades the not-implemented message; a plural or non-singular resource value
fails `node-param-resource-with-plural-option`.

## L2 — Editor fields (`descriptions/<Resource>/<Resource>Description.ts` + field modules)

**Add.** One `INodeProperties[]` per resource, operation fields grouped under
`// ---- <resource>:<operation> ----` banners. Every field repeats **both** keys in
`displayOptions.show`: `resource` **and** `operation`. Fields of one operation must
never be visible for another.

**Breaks if missed.** A field shown but never read (dead UI) or read but never shown
(a silent parameter) breaks the UI↔request contract; a field visible for the wrong
operation sends garbage or fails lint.

## L3 — Display conditions and collections (`displayOptions`, `groupOptionalParameters`)

**Add.** For optional fields of an operation, prefer a `collection` parameter
(`type: 'collection'`, `default: {}`). Repeated arrays of objects are a `collection`
with `typeOptions.multipleValues`; repeated arrays of strings are a `string` with
`typeOptions.multipleValues`. When the resource is wrapped by
`groupOptionalParameters`, the collection is generated automatically and labelled from
`COLLECTION_LABELS`.

**Breaks if missed.** `loadOptionsDependsOn` naming a collection path instead of the
root name breaks the dependency; a `limit` shown while `returnAll` is on confuses the
UI; a missing `COLLECTION_LABELS` entry falls back to "Optional Settings" (accepted,
but check the intended label).

## L4 — Input validation (`requests/<resource>/parameters.ts` + field modules)

**Add.** `require<Resource>Uuid(ctx, itemIndex, purpose)` reading the locator via
`locatorValue`, throwing `NodeOperationError` with `{ itemIndex }` when empty, and
returning `encodePathSegment(uuid)`. Add shared validation helpers (patterns, length
limits, ranges) here so every operation reuses them.

**Breaks if missed.** A required id enforced only by the API (instead of locally)
fails late and opaquely; an empty string sent to the API causes a 422
(`TrimStrings` → `null`); inconsistent validation across operations invites drift.

## L5 — Request builders (`requests/<resource>/<operation>.ts`)

**Add.** One pure function per operation: `export async function <verb><Object>Request(
this: IExecuteFunctions, itemIndex: number): Promise<CoolifyRequest>`. Return
`{ method, path, qs?, body?, retrySafety? }` with a **relative** path that never
contains `/api/v1`. Never call the transport or read credentials.

**Breaks if missed.** A builder touching `ctx.helpers.httpRequest` forks the transport
invariant (D9); a path with `/api/v1` or a leading slash double-prefixes at runtime;
an invented default "fills" the body and drifts from the contract (D2).

## L6 — Field contract (`requests/<resource>/<resource>Fields.ts`)

**Add.** Define each body field **once** in the resource's `*Fields.ts`, and use it for
both the editor rendering and the request body (`buildCreate<Resource>Body` /
`buildUpdate<Resource>Body`). The contract holds: `apiName`, `displayName`, editor
`type`, `description`, `defaultValue`, `options`, `required`, `apiDefault` (boolean
fields whose API default is `true`), `secret`, `rows`, `minValue`/`maxValue`,
`encoding` (base64).

**Breaks if missed.** A field defined in two places drifts; a field in the editor but
not the contract is shown-but-never-sent; a field in the contract but not the editor is
sent-but-never-shown. Either way the UI↔request contract is broken.

## L7 — Exports/registration (`requests/<resource>/index.ts`, `requests/index.ts`)

**Add.** Export `<resource>RequestBuilders: Record<string, CoolifyRequestBuilder>` from
`requests/<resource>/index.ts` (one entry per operation), and re-export the resource
barrel from `requests/index.ts`. Re-export the field contract and parameter helpers so
the description files can use them.

**Breaks if missed.** A registry key ≠ operation value means the description and the
dispatch disagree (D1); an unexported builder or contract symbol is silently
unreachable.

## L8 — Execution dispatch (`Coolify.execute()`, `withOperationCollectionFallback`)

**Add.** Nothing new for a normal operation: dispatch is
`resourceRequestBuilders[resource][operation]` and the request goes through
`coolifyApiRequest`. Only add special handling (pagination, response reshaping) when
the verified contract requires it — e.g. `auditEvent:list` paginates via
`fetchAuditEvents`.

**Breaks if missed.** Inventing pagination for a raw-array list (D6); special-casing an
operation that needs none (and vice versa); a collection fallback list that omits the
resource (D5).

## L9 — Transport/auth (`shared/apiRequest.ts`, `credentials/CoolifyApi.credentials.ts`)

**Add.** Nothing for a resource — the transport is shared. Confirm your builders go
through `coolifyApiRequest` and never read credentials.

**Breaks if missed.** A direct `helpers.httpRequest` call loses authentication, the
retry policy, and the error surface (D9); a builder reading credentials leaks the
token path into the request layer.

## L10 — Response handling (`execute()` return path, `singleResponseItems`-style logic)

**Add.** Keep the response shape as the API sends it. Return arrays as arrays, objects
as objects, `204`/empty as the established output. Do not reshape.

**Breaks if missed.** Reshaping the response breaks workflows that rely on the raw
shape; misreading array vs object drops or mangles data.

## L11 — Errors/retry/pagination (`errors`, `rateLimit.ts`, `asNodeError`)

**Add.** Only `NodeApiError` / `NodeOperationError` with `{ itemIndex }` are surfaced;
`asNodeError` wraps everything else. For writes, leave retry safety unsafe unless you
have proof a repeat is side-effect-free (D3).

**Breaks if missed.** A raw error rethrown unchanged violates `require-node-api-error`;
a write marked `'safe'` without proof risks double side effects (deploy, create).

## L12 — Docs/tests/CI (`resources/<RESOURCE>.md`, root docs, `.github/workflows/ci.yml`)

**Add.** Create or update `resources/<RESOURCE>.md` for the implemented resource and
its operations. Update the README resource inventory, operation count, and reference
link. Update other universal root guides only when shared setup, authentication,
workflow, or troubleshooting guidance changes. Validate affected Markdown links and
keep details in the resource reference to avoid duplication. **Do not create or update
`CHANGELOG.md`** for a resource change; the release pipeline generates changelog entries.
Keep the codex metadata in `Coolify.node.json` in sync. There is no test suite — do not
add one for a resource change.

**Breaks if missed.** A missing resource page or stale README link/inventory misleads
users (D2/D10); claiming test coverage that does not exist is a reportable falsehood.

## Using this map

Start at L1, walk to L12, and at each layer read the existing pattern in a comparable
resource before writing yours. After L5 and L6, reconcile the description's operation
values with the registry keys. After L12, run the gates (`typecheck`, `lint`, `build`)
and inspect the final diff. The full ordered checklist is
[`new-resource-checklist.md`](new-resource-checklist.md).

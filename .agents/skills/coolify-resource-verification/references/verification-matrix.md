# Verification Matrix

The expanded audit surface. Use it as a worksheet: one row per operation, one pass per
group.

## Per-operation worksheet

Copy this table and fill it for each operation under audit. Leave a cell `UNVERIFIED`
rather than guessing.

| Cell                           | Source used | Value observed | Contract says | Match? |
| ------------------------------ | ----------- | -------------- | ------------- | ------ |
| HTTP method                    |             |                |               |        |
| Path (relative, no `/api/v1`)  |             |                |               |        |
| Path params (encoded)          |             |                |               |        |
| Query params                   |             |                |               |        |
| Required headers               |             |                |               |        |
| Body fields                    |             |                |               |        |
| Required vs optional           |             |                |               |        |
| Enums / accepted values        |             |                |               |        |
| Types                          |             |                |               |        |
| Defaults                       |             |                |               |        |
| Constraints                    |             |                |               |        |
| Response shape                 |             |                |               |        |
| Success status                 |             |                |               |        |
| Documented errors              |             |                |               |        |
| Auth / scope                   |             |                |               |        |
| Pagination                     |             |                |               |        |
| Sync vs queued                 |             |                |               |        |
| Version-specific               |             |                |               |        |
| Side effects / destructiveness |             |                |               |        |
| `retrySafety`                  |             |                |               |        |

## Twelve-layer trace

For every operation, walk the whole chain. At each layer: what to inspect, and the
signal of an inconsistency.

| #   | Layer                          | Inspect                                                                                                                                 | Inconsistency signal                                                                                     |
| --- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 1   | Resource/operation definitions | `resource` options, `resourceRequestBuilders`, `resourceLabels` in `Coolify.node.ts`; `operation` options in `<Resource>Description.ts` | operation listed without a registry key; label not singular/title-cased; `noDataExpression` missing      |
| 2   | Editor descriptions            | field objects in `<Resource>Description.ts` + sibling field modules                                                                     | field shown but never sent; sent but never shown; missing `displayOptions.show.resource`/`.operation`    |
| 3   | Display conditions             | `displayOptions.show`, `loadOptionsDependsOn`, locator modes, collection grouping                                                       | field visible for the wrong operation; dependency naming a collection path instead of the root name      |
| 4   | Input validation               | `require<Resource>Uuid`, readers in `requests/<resource>/parameters.ts`, `*Fields.ts` validators                                        | required id enforced only by the API; empty string sent; wrong regex/range; nullable treated as required |
| 5   | Request builders               | `requests/<resource>/<operation>.ts`                                                                                                    | wrong method/path; `/api/v1` in path; raw unencoded path interpolation; invented defaults                |
| 6   | Field contract                 | `requests/<resource>/*Fields.ts`, `buildCreate<Resource>Body` / `buildUpdate<Resource>Body`                                             | editor field missing from contract or vice versa; create/update omission semantics swapped               |
| 7   | Exports/registration           | `requests/<resource>/index.ts`, `requests/index.ts`, `resourceRequestBuilders`                                                          | registry key ≠ operation value; builder exported but not registered, or vice versa                       |
| 8   | Execution dispatch             | `Coolify.execute()`, `withOperationCollectionFallback`                                                                                  | resource missing from a registry/label map; collection-fallback list omission; wrong builder mapped      |
| 9   | Transport/auth                 | `shared/apiRequest.ts`, `credentials/CoolifyApi.credentials.ts`                                                                         | call bypassing `coolifyApiRequest`; builder reading credentials; token logged                            |
| 10  | Response handling/output       | `execute()` return path, `returnJsonArray`, search-function results                                                                     | response reshaped; array vs object mishandled; picker returning name instead of uuid (or vice versa)     |
| 11  | Errors, retry, pagination      | `shared/rateLimit.ts`, `asNodeError`, `fetchAuditEvents`                                                                                | write marked `'safe'` without proof; paginated endpoint unpaginated or vice versa; unbounded loop        |
| 12  | Docs/tests/CI                  | `resources/<RESOURCE>.md`, root docs, `.serena/memories`, `.github/workflows/ci.yml`                                                   | counts/labels/behaviour disagree; broken links; claiming coverage that does not exist; gate not run      |

## Contract group

- [ ] Method matches the pinned upstream contract (OpenAPI + controller at the same tag).
- [ ] Path matches, is relative to the credential base URL, and never contains `/api/v1`.
- [ ] Path parameters are built with `encodePathSegment` (`shared/pathSegment.ts`); no raw
      interpolation of a user value.
- [ ] Query keys use the API's exact names and casing; values use documented types.
- [ ] Body keys use the API's exact names and casing.
- [ ] Required fields are always sent; optional fields are conditional.
- [ ] Enums contain exactly the documented values.
- [ ] Defaults match the API, not just the editor.
- [ ] Constraints (length, range, regex, base64, cron) enforced locally or deliberately
      left to the API — either way, verified against the source, not assumed.
- [ ] Response shape understood (object, raw array, or paginated envelope).
- [ ] Success and error status codes understood; spec-vs-controller differences recorded
      as UNRESOLVED, not silently resolved.
- [ ] Auth/scope/team requirements understood.

## UI ↔ request consistency

- [ ] Every editor field for the operation is read by the builder (directly or via the
      field contract) and reaches qs/body/path.
- [ ] Every value the builder sends has a corresponding editor field for that operation.
- [ ] `displayOptions.show` names both `resource` and `operation` on every field.
- [ ] `required: true` is present exactly where the API requires the value.
- [ ] No field is visible in two operations with different semantics (same `name` reused
      across operations must be gated per operation).
- [ ] V2 collection parameters (`<resource><Operation>Options`) and v1 flat fallbacks
      resolve to the same builder reads.
- [ ] Description lint rules satisfied (final-period rule, "Whether…" for booleans,
      title-cased names, sorted options at 5+, explicit “none” option for unset
      options, no `required` on collection items) — `pnpm run lint` proves these, so
      run it and report real output.

## Field contract and optional-field semantics

- [ ] Each body field is defined **once** in `requests/<resource>/*Fields.ts` and used by
      both the description renderer and the body builder.
- [ ] The contract's field set equals the published endpoint's property set in
      `openapi.yaml` — missing or extra fields are defects.
- [ ] Text sent only when non-empty; lists only when non-empty; numbers only when a
      number. Never an empty string/list or an invented default to “fill” the body.
- [ ] A boolean is sent when switched on; a boolean whose **API default is `true`**
      carries that default in the editor (`apiDefault` pattern) and is sent when switched
      **off**.
- [ ] Collection fields are sent only when the user added the item; an untouched
      collection is absent and the API default applies; the control carries the API
      default so an untouched-but-added item holds the API's value.
- [ ] Update operations: omitted field keeps the current value — booleans/enums are
      three-state; create defaults are never sent by update builders.
- [ ] Destructive operations state their effect in the operation description, carry a
      `notice` field, and make data removal an explicit toggle — never the side effect
      of an empty input.

## Types and style

- [ ] `pnpm run build` is clean under `strict`, `noUnusedLocals`, `noImplicitReturns`,
      `noImplicitAny`, `strictNullChecks`.
- [ ] `import type` is used for type-only imports; no `any` leaks; `unknown` narrowed
      before use.
- [ ] Named exports; constants `UPPER_SNAKE_CASE`; functions `camelCase`; TSDoc on
      exported functions explaining _why_.
- [ ] Prettier check scoped to touched files passes (repo-wide failures on untouched
      files are reported, not “fixed” by reformatting).

## Request shaping

- [ ] Builders are pure: no I/O, no credentials, no logging — they return a
      `CoolifyRequest` and never call the transport.
- [ ] `path` is relative and never contains `/api/v1`.
- [ ] Required identifiers are validated locally (`require<Resource>Uuid`) and throw
      `NodeOperationError` with `{ itemIndex }`.
- [ ] `qs`/`body` omitted entirely when the endpoint takes none.
- [ ] No response reshaping in builders — the API body is returned as sent.

## Locators and dependent options

- [ ] Pickers (`searchFunctions/index.ts`) return `{ name, value }` records with the
      documented value kind (uuid vs name) matching what the consuming builder reads via
      `locatorValue`.
- [ ] `loadOptionsDependsOn` names root parameter names, never a collection path.
- [ ] A dependent picker reads its parent correctly (root or operation collection) and
      returns `{ results: [] }` when the parent is unset.
- [ ] Every picker goes through `coolifyApiRequest`; no direct `httpRequest`.

## Pagination and limits

- [ ] Pagination exists only where the endpoint paginates — today only
      `auditEvent:list` (`fetchAuditEvents`). Raw-array list endpoints take no invented
      `returnAll`/`limit`.
- [ ] The loop is bounded (named page-cap constant), sequential (never parallel),
      terminating on exhaustion/repetition, and fails loudly on overflow instead of
      truncating silently.
- [ ] Per-page size and default limit are named constants matching the contract.
- [ ] Builder-side limits (e.g. filter length caps) are verified against the upstream
      source, not trusted because the builder enforces them.

## Errors, retry and robustness

- [ ] Every API call goes through `coolifyApiRequest`; no `helpers.httpRequest` anywhere
      else (grep to prove absence before claiming it).
- [ ] Only `NodeApiError` / `NodeOperationError` (with `{ itemIndex }`) are surfaced; a
      caught error is never re-thrown unchanged (`asNodeError` wraps everything else).
- [ ] `continueOnFail()` emits `{ error }` per item and continues.
- [ ] Permanent failures surface immediately preserving Coolify's status, message and
      body; retryable failures follow `rateLimit.ts` (transient set, wait precedence
      `Retry-After` → `X-RateLimit-Reset` → backoff+jitter, `MAX_RETRIES = 3`,
      `MAX_RETRY_AFTER_MS = 60_000`).
- [ ] `retrySafety` correct: reads safe by default; a write `'safe'` only with proof a
      repeat is side-effect-free. Current explicit overrides re-grepped, not quoted
      from memory.
- [ ] The wait is abortable; retries are never parallel; per-request timeout is the
      internal `REQUEST_TIMEOUT_MS`.
- [ ] Non-JSON/unexpected bodies are handled, not assumed; `returnFullResponse` /
      `ignoreHttpStatusErrors` in the transport are deliberate (headers feed the retry
      policy).

## n8n v1/v2 compatibility

- [ ] `version: [1, 2]`, `usableAsTool: true`, and the v1/v2 optional-field split are
      intact.
- [ ] A resource that groups optional fields appears in **both** the
      `groupOptionalParameters` union (`descriptions/parameterCollections.ts`) and the
      hardcoded list in `withOperationCollectionFallback`
      (`shared/parameterResolution.ts`). A resource excluded because all its fields are
      required (e.g. `cloudToken` today) is a deliberate omission — distinguish it from
      a forgotten one.
- [ ] Inside a collection, root conditions are root-relative (`/resource`, `/operation`);
      sibling conditions stay relative; `@version` is never rewritten.
- [ ] Resource/operation selectors keep `noDataExpression: true`; resource label is
      singular and title-cased.
- [ ] No operation/parameter/field renamed or removed without a v2 migration path; v1
      workflows still resolve their flat parameters.

## Docs

- [ ] `resources/<RESOURCE>.md` documents implemented operations and verified behavior;
      the README inventory, operation counts, and links match the code.
- [ ] Universal root guides are updated only when shared guidance changes and link to
      detailed resource references instead of duplicating them.
- [ ] All changed Markdown links resolve. `CHANGELOG.md` remains unchanged by resource
      implementation; release automation owns generated release entries.
- [ ] `.serena/memories` do not contradict the code — and where they do, the
      disagreement is reported as a finding (memory never wins over code).

## Security

- [ ] The bearer token is never read, logged, echoed, copied into code/tests/errors or
      committed.
- [ ] No secret-looking identifier is assigned a literal (lint `no-hardcoded-secrets`).
- [ ] Error output never exposes the token or credential configuration.
- [ ] Sensitive response fields are not re-emitted as defaults anywhere.

## Recording results

- A checked-and-correct item is **VERIFIED** with the source.
- A checked-and-wrong item is a **confirmed defect** with expected vs observed.
- A suspicious-but-unproven item is a **potential defect**.
- A source conflict is **UNRESOLVED** with both sides.
- An unchecked item is **UNVERIFIED** / **not run**, with the reason.
- A reconciled count is reported with all three numbers (description options, registry
  keys, dispatch entries), not as a bare “consistent”.

## Related references

- Baseline: [`codebase-baseline.md`](codebase-baseline.md)
- Evidence labels and report template: [`evidence-and-reporting.md`](evidence-and-reporting.md)
- Defect classes: [`defect-patterns.md`](defect-patterns.md)

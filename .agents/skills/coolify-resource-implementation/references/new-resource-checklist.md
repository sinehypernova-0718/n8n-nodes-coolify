# New or Extended Resource Checklist

Use this checklist for a new Coolify resource or a set of operations that completes an
existing resource. Follow `AGENTS.md` for approval gates and exact conventions; this
checklist is an implementation map, not a substitute for inspecting the live patterns.

Related depth: [`codebase-baseline.md`](codebase-baseline.md) (tree/symbols/gates),
[`implementation-map.md`](implementation-map.md) (per-layer build map),
[`contracts-and-patterns.md`](contracts-and-patterns.md) (field contract, optional-field
semantics, retry safety, v1/v2), [`defect-patterns.md`](defect-patterns.md) (what goes
wrong), [`mcp-methodology.md`](mcp-methodology.md) (connector usage).

## 1. Investigate and plan

- [ ] Check `git status` and preserve existing user changes.
- [ ] Inspect `nodes/Coolify/Coolify.node.ts`, a comparable resource description and
      request registry, and any relevant field contract or search function.
- [ ] Find the repository's OpenAPI contract. If it is not present, consult official
      Coolify documentation or the upstream OpenAPI at a pinned tag.
- [ ] For every requested operation, record method, path (relative, no `/api/v1`),
      query/body/path parameters, requiredness, enum values, API defaults, constraints,
      response shape, and whether repeating the mutation is safe.
- [ ] Identify destructive effects, empty-body responses, pagination, locators, and any
      operation-specific response handling from evidence.
- [ ] Present the required evidence-based plan and wait for explicit approval before
      editing, as required by `AGENTS.md`. Mark spec/controller conflicts UNRESOLVED.

## 2. Define the editor and request contract

- [ ] Add only API-documented fields. For body fields, define the field contract once
      under `nodes/Coolify/requests/<resource>/` and use it to render the description
      and build the body.
- [ ] Put operation fields under `nodes/Coolify/descriptions/<Resource>/`; keep every
      field scoped to both its resource and operation (`displayOptions.show` with
      `resource` and `operation`).
- [ ] List only implemented operations in the operation selector. Give every operation
      option an `action` and keep selector values aligned with request registry keys.
- [ ] Keep required identifiers visible as required fields; use the established
      `resourceLocator` pattern when users should choose a related Coolify resource.
- [ ] Follow the field default and omission rules: do not send empty values or invented
      defaults; record `apiDefault` for booleans whose API default is `true`; preserve
      the distinct behaviour for create and partial update (three-state selectors).
- [ ] If using optional-parameter grouping, inspect how `groupOptionalParameters` and
      `withOperationCollectionFallback` accept resource names and update their
      supported-resource handling (both lists) as needed. Add a `COLLECTION_LABELS`
      entry for new grouped collections.
- [ ] For destructive operations, state the effect in the operation description, add
      the required `notice`, and make data removal an explicit choice.

## 3. Add request builders and exports

- [ ] Create one `requests/<resource>/<operation>.ts` builder per operation with the
      project `CoolifyRequestBuilder` signature.
- [ ] Read parameters using the established helpers and defaults. Validate required
      identifiers locally (`require<Resource>Uuid`) with `NodeOperationError` and
      `{ itemIndex }`.
- [ ] Return a path relative to the credential base URL, without `/api/v1`; encode
      user-provided path segments using `encodePathSegment`.
- [ ] Build query and body keys exactly as documented. Omit unset optional values and
      preserve the documented response without reshaping it.
- [ ] Leave retry safety at the safe default for reads; keep writes unsafe unless
      endpoint evidence proves retries safe.
- [ ] Register and export every builder from `requests/<resource>/index.ts` and
      `requests/index.ts`.

## 4. Wire descriptions, search, and dispatch

- [ ] Export the resource description through its directory `index.ts` and
      `descriptions/index.ts`.
- [ ] Add the resource to the resource selector and include its description fields in
      `nodeProperties` in `Coolify.node.ts`.
- [ ] Add the resource request-builder registry to `resourceRequestBuilders` and its
      singular display label to `resourceLabels`.
- [ ] If a resource locator needs searchable choices, add or extend its
      `searchFunctions/index.ts` implementation and wire it through `methods.listSearch`.
      Follow existing locator dependency (root parameter names) and collection fallback
      patterns. Dependent pickers return `{ results: [] }` when the parent is unset.
- [ ] Add pagination or special response handling only if the verified endpoint
      requires it; keep ordinary response shapes unchanged.
- [ ] Confirm `continueOnFail` and the node's `NodeApiError` / `NodeOperationError`
      handling still apply to the new dispatch path.

## 5. Verify and review

- [ ] Compare each built request's method, path, query keys, and body keys with the
      verified API contract (run a compiled builder where behaviour is in doubt).
- [ ] Compare the rendered description fields with the fields the builder reads and
      sends; confirm no field leaks into another operation.
- [ ] Confirm the description's operation values and request registry keys are the
      same set (report all three counts: description options, registry keys, dispatch).
- [ ] Create or update `resources/<RESOURCE>.md` for this resource. For an operation
      added to an existing resource, update its existing reference page.
- [ ] Update the README resource table, implemented operation count, and reference link.
      Update `GETTING-STARTED.md`, `AUTHENTICATION.md`, `EXAMPLES.md`, or
      `TROUBLESHOOTING.md` only when shared guidance in that file changes.
- [ ] Validate every changed Markdown link. Keep operation detail in the resource page
      and link to it from universal root docs instead of duplicating its reference content.
- [ ] Leave `CHANGELOG.md` unchanged. Resource implementation work does not add or edit
      changelog entries; the release pipeline generates them.
- [ ] Run the checks required by `AGENTS.md`: for resource, description, or request
      changes this includes `pnpm run typecheck`, `pnpm run lint` and `pnpm run build`.
- [ ] Run a Prettier check on changed files if formatting was touched. Do not reformat
      unrelated files to satisfy a repository-wide check.
- [ ] Do not add a test framework: the package has no test suite or test script. If a
      focused verification cannot be performed, report that limitation instead of
      claiming success.
- [ ] Inspect `git diff` and `git status`; confirm only the approved files changed and
      report actual commands and results.

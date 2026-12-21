# MCP and Connector Methodology

How to use the available connectors for research and code navigation without
over-trusting any single source. This is the implementation-side reading of
`AGENTS.md` §3 (which is the routing authority).

Tool availability is **session-dependent**. Discover what is mounted before relying on
a namespace, and fall back to native tools when a namespace is absent. Never report a
connector call you did not make.

## Discovery

In Code Mode, query the global `search()` function before using an unfamiliar namespace,
with a capped `limit`, and shape the result to the minimum fields you need:

```js
search({ namespace: 'serena' });
search({ namespace: 'git' });
search({ namespace: 'github' });
search({ namespace: 'exa' });
search({ namespace: 'context7' });
search({ namespace: 'fff' });
search({ namespace: 'sequential-thinking' });
```

Call only tool paths that `search()` returned **in this session**; inventories change
between sessions. An empty namespace in one session does not prove the server is
universally unavailable — it means this session cannot use it; use the native fallback
(`rg`, `fd`, shell `git`, direct reads) and record which path you used. Reuse discovery
results for the rest of the session; never re-enumerate a namespace already listed.

If Serena's semantic access is unavailable in a session, verify with a symbol you know
exists (e.g. `coolifyApiRequest`) before trusting empty results, and fall back to `fff` +
direct reads. Say so in the report when it happens.

## Sequential thinking (structure the implementation)

Use the sequential-thinking tool as the work's spine, not as evidence:

1. **Decompose** — one thought per phase: contract → plan → implement (per layer) →
   verify → report. State the estimated thought count up front.
2. **Revise explicitly** — when evidence contradicts an assumption (e.g. the controller
   accepts a field the spec does not publish), record a revision thought rather than
   silently editing course.
3. **Branch sparingly** — only for genuinely competing contract hypotheses; resolve
   branches with sources, not preferences.
4. **Close** — the final thought states the design of the report: files changed,
   contract sources, gates run, open questions.

Thinking never upgrades a claim's label. Only read sources do that.

## Coolify contract research

### Upstream OpenAPI + source (primary)

Fetch at a **pinned release tag** of `coollabsio/coolify` — never "latest" without
recording the tag/date. Record:

- the tag and the date checked;
- method, path (relative to the credential base URL), path/query/body parameters;
- required vs optional, enums, defaults, constraints;
- response shape and status codes;
- auth/ability/team scoping;
- version-specific notes (a parameter present in `v4.7.6` may be absent in `v4.4.6` —
  report which contract the node targets).

When the spec and the controller disagree, record both and mark **UNRESOLVED**
(defect pattern D11). Controller wins for "what is accepted"; spec wins for "what is
published".

### GitHub MCP

Use for the upstream `coollabsio/coolify` source/OpenAPI at a pinned tag
(`openapi.yaml`, `routes/api.php`, `app/Http/Controllers/Api/*`), and for this repo's
issues, PRs, actions and releases. Authentication is not authorisation: confirm scope
before any mutating call. Never use it for local history (shell `git` owns that).

### Exa

Use for discovery and "what changed" questions:

- web search — find the endpoint page, changelog, or release note.
- web fetch — read a known page as prose.

Exa is good for broad coverage; it is not a substitute for the pinned upstream spec.

### Firecrawl

Use for structured extraction from `coolify.io`:

- scrape one page; map the docs tree; search within the site.

Firecrawl is the most context-expensive server here — reach for it when structure
matters, not for cheap lookups. If it is unavailable, use `webfetch` on the exact URL.

### Published docs

Good for auth, rate limits and error shapes; weakest for exact field sets. Never let a
docs page override the spec/controller pair without marking the conflict.

## Repository navigation

### Serena

Preferred for symbol-level work when the project is active (`n8n-nodes-coolify`):

- symbol overviews before reading a file;
- definition lookup (`include_body: false`, `depth: 0` first);
- referencing symbols before judging a shared symbol (e.g. `coolifyApiRequest`,
  `encodePathSegment`, `groupOptionalParameters`, `withOperationCollectionFallback`);
- diagnostics for touched files;
- pattern search for strings/config;
- memories — orientation only; verify every fact against the tree (they may lag).

In the `ide` context some filesystem tools are removed; use native reads and shell for
those. If semantic queries return nothing for a symbol you know exists, the project is
not active — say so; do not conclude the symbol is missing.

### fff

Fast indexed search over the git-tracked checkout:

- `grep` — content with context;
- `find_files` — paths;
- `multi_grep` — one OR search over several identifiers.

fff results are **pointers, not proof**: on a no-exact-hit query it auto-broadens and
fuzzy-matches, so a returned line can be an approximation. Read the file before
asserting a symbol, type, field or line number, and never treat an "approximate" hit
as evidence.

### Native fallbacks

`rg` for content, `fd` for filenames, shell `git` for status/diff/log (local VCS is
`git`'s job per `AGENTS.md` §3; the `git` MCP namespace may be empty in a given
session — fall back and say so). On Windows use PowerShell syntax, quote paths with
spaces, and avoid recursive `Get-ChildItem` over `node_modules`.

## n8n API questions

### Context7

Version-accurate `n8n-workflow` documentation: `IExecuteFunctions` helpers,
`INodeProperties` field types, `resourceLocator` / `loadOptionsDependsOn`,
`NodeHelpers.displayParameter`, error classes (`NodeApiError`, `NodeOperationError`).
If Context7 is unavailable, read the installed types under `node_modules/n8n-workflow`
directly.

## Browser verification (rare, deliberate)

### Playwright

Only for real-browser checks: the n8n editor rendering a resource, locator behaviour
in the UI, or a Coolify instance page. This repo's checks are unit/build-level; do not
reach for Playwright to answer a contract question a spec page answers better. Any
live-instance use is out of scope for a write task unless the user explicitly asks.

## Context reduction

### context-mode (optional)

Use only when the payload is bulky **and** you need an aggregate or repeated queries
(large grep/log output, a spec you will query many times). Summaries are maps, never
evidence: read the exact code before implementing or asserting against it. For a file
you are about to edit, or a single symbol, inline reads are cheaper.

## Cross-checking

- Use one server for the job; add a second only when it adds information.
- Cross-check a critical claim with at least two independent sources.
- Do not ask another agent "is it correct?" instead of reading the code and the
  contract yourself.
- Web snippets, AI output and memory are never authoritative.
- Record which connector produced each fact, especially when the answer is
  **UNRESOLVED**.

## Order of authority

```text
Upstream Coolify OpenAPI (pinned tag) + upstream source at the same tag
  > Published Coolify docs (auth, rate limits, errors)
  > Working tree (verified contracts, builders, AGENTS.md, this skill's references)
  > .serena memories
  > Search snippets / third-party examples / assumptions
```

A lower source never overrides a higher one. A disagreement is a finding.

## Practical recipes

### "What is the contract of this endpoint?"

1. Fetch the pinned OpenAPI operation + controller route.
2. Record method, relative path, params, body, response, requiredness, defaults.
3. Mark spec/controller conflicts UNRESOLVED; controller wins for "accepted", spec for
   "published".

### "How do I add this operation to the node?"

1. Read a comparable builder and its field contract (e.g. `requests/<resource>/get.ts`
   - `<resource>Fields.ts`).
2. Build the field contract, builder, registry entry, description field, and dispatch
   wiring per [`implementation-map.md`](implementation-map.md).
3. Reconcile the operation selector with the registry keys; add the resource to the
   two collection-fallback lists if it groups optional fields (D5).

### "Does this field reach the request?"

1. Find the description field by `name`.
2. Find the field contract entry in `*Fields.ts`.
3. Find the builder's read (`getNodeParameter` / body-builder) with the same string.
4. Confirm `displayOptions.show.operation` includes the operation that reads it, and the
   send/omit rule matches the contract (empty, boolean, collection — see
   [`contracts-and-patterns.md`](contracts-and-patterns.md)).

### "Is this mutation safe to retry?"

1. Read the endpoint semantics: is a repeat a no-op (stop) or a second side effect
   (deploy, create)?
2. Only a provable no-op repeat is `retrySafety: 'safe'`. Leave everything else at the
   default `unsafe`.

### "Is the pagination needed?"

1. Confirm from the pinned contract whether the endpoint paginates (today only
   `auditEvent:list` does).
2. For a paginated endpoint, reuse the `fetchAuditEvents` pattern; for raw-array lists,
   add no `returnAll`/`limit` (D6).

### "Were the selectors, registry and dispatch reconciled?"

1. Count `action:` entries in `<Resource>Description.ts`.
2. Count keys in `<resource>RequestBuilders` (`requests/<resource>/index.ts`).
3. Confirm the resource in `resourceRequestBuilders`, `resourceLabels` and
   `nodeProperties` (`Coolify.node.ts`).
4. Report all three numbers, or name the exact missing/extra item (D1).

## What not to do

- Do not assume Serena, Firecrawl, Playwright or the `git` namespace is mounted —
  discover first, fall back, and record the path used.
- Do not use a web snippet as the sole proof of an API contract.
- Do not implement beyond the approved scope, and never edit before the approval gate.
- Do not run mutating GitHub or git operations without authorization.
- Do not silently prefer the code (or the memory) when sources disagree; report
  **UNRESOLVED**.
- Do not claim a build/lint/typecheck ran if the command was not executed — and there
  is no `test` script to run (D10).

## Related references

- Baseline and symbols: [`codebase-baseline.md`](codebase-baseline.md)
- Layer build map: [`implementation-map.md`](implementation-map.md)
- Contract semantics: [`contracts-and-patterns.md`](contracts-and-patterns.md)
- Defect classes: [`defect-patterns.md`](defect-patterns.md)

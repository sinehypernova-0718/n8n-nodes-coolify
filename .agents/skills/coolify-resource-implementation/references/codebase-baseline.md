# Codebase Baseline

Facts to establish before implementing. Treat every line as **VERIFIED against the
working tree** at the time this reference was updated; re-check paths and
counts after any change. Counts recorded here are a starting map, never a substitute for
reconciling the description, registry and dispatch yourself.

## Package identity

- Name: `@sinehypernova-0718/n8n-nodes-coolify`
- Version: `0.3.1` (re-read `package.json`; it moves)
- Package manager: `pnpm@12.4.2`
- Node API version: `1` (`n8n.n8nNodesApiVersion`)
- Strict mode: `n8n.strict: true`
- Published files: `dist` only
- Peer dependency: `n8n-workflow`
- Dev tooling: `@n8n/node-cli` (`*`), ESLint 9.29.0, Prettier 3.8.3, TypeScript 5.9.3,
  release-it 20.2.0
- Scripts: `build`, `build:watch`, `dev`, `lint`, `lint:fix`, `release`,
  `release:local`, `typecheck` (`tsc --noEmit`), `prepublishOnly`, `changelog`
- **No `test` script.** Gates are `typecheck`, `lint`, `build`; verify from
  `package.json` and CI on every task.

## Node and credential

| Item             | Value                                   |
| ---------------- | --------------------------------------- |
| Node class       | `Coolify implements INodeType`          |
| Node file        | `nodes/Coolify/Coolify.node.ts`         |
| Node name        | `coolify`                               |
| Display name     | `Coolify`                               |
| Node versions    | `[1, 2]` (v2 is the default layout)     |
| Group            | `['input']`                             |
| `usableAsTool`   | `true`                                  |
| Inputs/outputs   | `NodeConnectionTypes.Main`              |
| Credential       | `coolifyApi` (required)                 |
| Credential class | `CoolifyApi implements ICredentialType` |
| Credential test  | `GET /team`                             |
| Base URL default | `https://app.coolify.io/api/v1`         |

Credential fields (`credentials/CoolifyApi.credentials.ts`): `host` (display name "Base
URL", default above) and `accessToken` (display name "Access Token", password, default
`''`). Authentication attaches `Authorization: Bearer …` and `Accept: application/json`
at runtime. The token must never be read, logged, echoed or committed.

## Resource counts and operation sets

| Resource value    | Description file                                             | Registry symbol                  | Operations |
| ----------------- | ------------------------------------------------------------ | -------------------------------- | ---------: |
| `application`     | `descriptions/Application/ApplicationDescription.ts`         | `applicationRequestBuilders`     |         42 |
| `auditEvent`      | `descriptions/AuditEvent/AuditEventDescription.ts`           | `auditEventRequestBuilders`      |          1 |
| `cloudInitScript` | `descriptions/CloudInitScript/CloudInitScriptDescription.ts` | `cloudInitScriptRequestBuilders` |          5 |
| `cloudToken`      | `descriptions/CloudToken/CloudTokenDescription.ts`           | `cloudTokenRequestBuilders`      |          6 |
| `database`        | `descriptions/Database/DatabaseDescription.ts`               | `databaseRequestBuilders`        |         17 |
| `deployment`      | `descriptions/Deployment/DeploymentDescription.ts`           | `deploymentRequestBuilders`      |          5 |
| `destination`     | `descriptions/Destination/DestinationDescription.ts`         | `destinationRequestBuilders`     |          6 |
| `digitalOcean`    | `descriptions/DigitalOcean/DigitalOceanDescription.ts`       | `digitalOceanRequestBuilders`    |          5 |
| `dns`             | `descriptions/Dns/DnsDescription.ts`                         | `dnsRequestBuilders`             |          9 |
| `giteaApp`        | `descriptions/GiteaApp/GiteaAppDescription.ts`               | `giteaAppRequestBuilders`        |          1 |
| `githubApp`       | `descriptions/GitHubApp/GitHubAppDescription.ts`             | `githubAppRequestBuilders`       |          6 |
| `gitlabApp`       | `descriptions/GitLabApp/GitLabAppDescription.ts`             | `gitlabAppRequestBuilders`       |          4 |
| `hetzner`         | `descriptions/Hetzner/HetznerDescription.ts`                 | `hetznerRequestBuilders`         |          7 |
| **Total**         |                                                              |                                  |    **114** |

Exact operation sets (registry keys in `requests/<resource>/index.ts`):

- `application` (42): `addDestination`, `clone`, `createDockerfile`,
  `createDockerImage`, `createEnv`, `createPreviewDeployment`, `createPrivateDeployKey`,
  `createPrivateGithubApp`, `createPublic`, `createStorage`, `createTag`, `delete`,
  `deleteEnv`, `deletePreviewDeployment`, `deleteStorage`, `deleteStorageBackupSchedule`,
  `deleteTag`, `get`, `getLogs`, `getPreviewDeployment`, `getPreviewLogs`, `list`,
  `listDestinations`, `listEnvs`, `listPreviewDeployments`, `listRollbackImages`,
  `listStorages`, `listTags`, `migrate`, `move`, `removeDestination`, `restart`,
  `rollback`, `runStorageBackup`, `setStorageBackupSchedule`, `start`, `stop`, `update`,
  `updateEnv`, `updateEnvsBulk`, `updatePreviewDomains`, `updateStorage`
- `auditEvent`: `list`
- `cloudInitScript`: `create`, `delete`, `get`, `list`, `update`
- `cloudToken`: `create`, `delete`, `get`, `list`, `update`, `validate`
- `database`: `createClickhouse`, `createDragonfly`, `createKeydb`, `createMariadb`,
  `createMongodb`, `createMysql`, `createPostgresql`, `createRedis`, `createSqlite`,
  `delete`, `get`, `getLogs`, `list`, `restart`, `start`, `stop`, `update`
- `deployment`: `cancel`, `deploy`, `get`, `list`, `listApplicationDeployments`
- `destination`: `create`, `delete`, `get`, `list`, `listByServer`, `update`
- `digitalOcean`: `createServer`, `getImages`, `getRegions`, `getSizes`, `getSshKeys`
- `dns`: `createApplicationDnsRecord`, `createServiceDnsRecord`, `getApplicationDns`,
  `getServiceDns`, `listZones`, `releaseApplicationDnsRecord`,
  `releaseServiceDnsRecord`, `replaceApplicationDnsRecord`,
  `replaceServiceDnsRecord`
- `giteaApp`: `list`
- `githubApp`: `createGithubApp`, `deleteGithubApp`, `list`,
  `loadGithubAppRepositories`, `loadGithubRepositoryBranches`, `updateGithubApp`
- `gitlabApp`: `createGitlabApp`, `deleteGitlabApp`, `list`, `updateGitlabApp`
- `hetzner`: `createServer`, `getFirewalls`, `getImages`, `getLocations`, `getNetworks`,
  `getServerTypes`, `getSshKeys`

Reconcile on every implementation:

```text
count(action: entries in <Resource>Description.ts)
  == count(keys in <resource>RequestBuilders, requests/<resource>/index.ts)
  == operations dispatched for that resource in Coolify.node.ts
```

No test enforces this. A single drift is a defect.

## Layered architecture map

- `nodes/Coolify/Coolify.node.ts` — class `Coolify implements INodeType`.
  - `nodeProperties` = the `resource` selector + `...applicationFields`,
    `...auditEventFields`, `...cloudInitScriptFields`, `...cloudTokenFields`,
    `...databaseFields`, `...deploymentFields`, `...destinationFields`,
    `...digitalOceanFields`, `...dnsFields`, `...giteaAppFields`, `...githubAppFields`,
    `...gitlabAppFields`.
  - `resourceRequestBuilders: Record<string, Record<string, CoolifyRequestBuilder>>`
    maps each resource value to its own registry (dispatch is per resource).
  - `resourceLabels: Record<string, string>` holds the singular display labels.
  - `asNodeError(node, error, itemIndex)` passes `NodeApiError` / `NodeOperationError`
    through and wraps everything else.
  - `continueOnFailOutput(error)` keeps the API body next to `{ error: ... }`.
  - `fetchAuditEvents(...)` — the only operation `execute()` special-cases
    (`auditEvent:list`); paginates with named constants (page size 100, default limit
    50, at most 1000 pages — re-read before quoting).
  - `execute()`: reads `resource`/`operation`, resolves the builder, wraps the context
    with `withOperationCollectionFallback(this, nodeProperties)`, calls the builder,
    then sends the `CoolifyRequest` through `coolifyApiRequest`; honours
    `continueOnFail()` with an `{ error }` item.
  - `methods.listSearch` = `{ searchApplications, searchDatabases, searchServices,
searchProjects, searchServers, searchTags, searchCloudInitScripts,
searchDeployableResources, searchDestinations, searchGlobalDestinations,
searchEnvironments }`; `methods.loadOptions` = `{ getEnvironments, getTagNames }`.
- `nodes/Coolify/descriptions/` — per-resource folders:
  `<Resource>/<Resource>Description.ts` (operation selector + one section per
  operation), sibling field modules where the resource needs them
  (`Application/applicationCreateFields.ts`, `applicationFieldProperties.ts`,
  `applicationUpdateFields.ts`, `storageBackupScheduleFields.ts`,
  `Database/databaseCreateFields.ts`, `databaseUpdateFields.ts`,
  `databaseFieldProperties.ts`), per-resource `index.ts` barrels;
  `descriptions/index.ts` re-exports the ten `<resource>Fields` arrays.
  `descriptions/parameterCollections.ts` — `groupOptionalParameters` and the
  v1/v2 optional-field rewriting. Its resource union and the hardcoded list in
  `withOperationCollectionFallback` (`shared/parameterResolution.ts`) are two
  separate literal lists that must agree (defect pattern D5).
- `nodes/Coolify/requests/` — one `<operation>.ts` per operation;
  `<resource>/index.ts` exports `<resource>RequestBuilders`; `requests/index.ts` is the
  barrel; `requests/types.ts` defines `CoolifyRequest`
  (`{ method, path, qs?, body?, retrySafety? }`) and `CoolifyRequestBuilder`
  (`(this: IExecuteFunctions, itemIndex: number) => Promise<CoolifyRequest>`).
  `<resource>/*Fields.ts` holds the field contract and `buildCreate<Resource>Body` /
  `buildUpdate<Resource>Body`; `<resource>/parameters.ts` holds
  `require<Resource>Uuid` and shared validation.
- `nodes/Coolify/shared/` — `apiRequest.ts` (`coolifyApiRequest`,
  `COOLIFY_CREDENTIAL_TYPE`, `REQUEST_TIMEOUT_MS = 30_000`), `rateLimit.ts` (retry
  policy, deliberately free of `n8n-workflow` imports), `parameterResolution.ts`
  (`operationOptionsParameterName`, `getCollectionParameter`,
  `withOperationCollectionFallback`), `pathSegment.ts` (`encodePathSegment`),
  `locatorValue.ts` (`locatorValue`, `locatorMode`).
- `nodes/Coolify/searchFunctions/index.ts` — the locator/load-option pickers; every
  picker calls `coolifyApiRequest` and must not bypass it.
- `credentials/CoolifyApi.credentials.ts` — see the node/credential table above.

## Transport invariant

Every Coolify API call goes through `coolifyApiRequest(ctx, method, path, options)` in
`shared/apiRequest.ts`. Never call `ctx.helpers.httpRequest` directly — authentication,
request shaping, the retry policy and the error surface exist exactly once, there.
`options.retrySafety` is the only way a write may ever be retried. The transport sets
`returnFullResponse: true` and `ignoreHttpStatusErrors: true` deliberately so the
rate-limit headers reach the retry policy; do not "clean this up".

Retry semantics (authoritative; re-read `shared/rateLimit.ts` before quoting details):
reads (`GET`/`HEAD`/`OPTIONS`) are safe by default; every write is unsafe unless the
builder passes `retrySafety: 'safe'`. Retryable failures are the transient status set
(`408`, `429`, `500`, `502`, `503`, `504` — not `501`) and the classified transport
error codes. Wait precedence: `Retry-After` → `X-RateLimit-Reset` → exponential backoff
plus jitter, capped at 30 s; a server-mandated wait beyond the 60 s budget fails the
request instead of retrying early. The rate limit is never hardcoded.

Explicit `retrySafety` in the current tree (grep-verified; re-grep before asserting):
`application:stop` → `'safe'` (the only safe write); `application:delete`,
`destination:delete`, `cloudInitScript:delete`, `deployment:deploy`,
`deployment:cancel` → `'unsafe'` (defensive; the method default is already unsafe).

## Special execution cases

| Case                 | Where                                                        | Behaviour                                                                                  |
| -------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| `auditEvent:list`    | `fetchAuditEvents` in `Coolify.node.ts`                      | Only paginated operation; `execute()` special-cases it instead of the plain dispatch path. |
| All other operations | `execute()` → `resourceRequestBuilders[resource][operation]` | Builder returns a `CoolifyRequest`; sent once through `coolifyApiRequest`.                 |
| Unknown resource     | `execute()` guard                                            | `NodeOperationError` naming the unsupported resource.                                      |
| Unknown operation    | `execute()` registry lookup                                  | `NodeOperationError` "…is not implemented yet" with `{ itemIndex }`.                       |
| Collection fallback  | `withOperationCollectionFallback(this, nodeProperties)`      | Lets builders read v2 collection parameters with a v1 flat-parameter fallback.             |
| Locator pickers      | `methods.listSearch` / `methods.loadOptions`                 | All route through `coolifyApiRequest`; dependent pickers return `{ results: [] }` unset.   |

## Config and CI

- `tsconfig.json`: `strict`, `noImplicitAny`, `noUnusedLocals`, `noImplicitReturns`,
  `strictNullChecks`, `commonjs`, `target: es2019`, `outDir: ./dist/`, declarations +
  sourcemaps; `include` covers `credentials/` and `nodes/` only (no test tree is
  type-checked).
- `.prettierrc.js`: tabs (width 2), single quotes, semicolons, `trailingComma: 'all'`,
  `printWidth: 100`, `endOfLine: 'lf'`, `arrowParens: 'always'`. Scope Prettier checks
  to touched files; never reformat a file the task did not change.
- `.github/workflows/ci.yml`: PRs + pushes to `master`; `pnpm install
--frozen-lockfile` → `pnpm run lint` → `pnpm run build`. There is no test job.
- `.github/workflows/publish.yml`: publishes to npm on `v*.*.*` tags.
- Default branch is `master`, not `main`. Node.js ≥ 22.

## What this baseline does not prove

- That Coolify accepts any endpoint or field. Only the pinned upstream contract proves
  that.
- That the descriptions match the builders. You must trace both.
- That a memory's counts or resource list match the code (they may lag).
- That lint/build/typecheck green implies contract correctness. It does not.

## Related references

- Layer build map: [`implementation-map.md`](implementation-map.md)
- Contract semantics: [`contracts-and-patterns.md`](contracts-and-patterns.md)
- Defect classes: [`defect-patterns.md`](defect-patterns.md)
- Verification counterpart skill: `../coolify-resource-verification/SKILL.md`

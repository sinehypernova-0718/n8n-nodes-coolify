# Readiness checks

Every check is read-only. Record `check · command · expected · observed · verdict`. A
mismatch is a **blocker**; a missing check is not a pass.

Sources: n8n docs — _Standards_ and _Publishing to npm_ (community nodes submission) and
_Node codex files_.

## A — package standards

| Check              | Command                                                                                                                     | Expected                                |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Package name       | `node -p "require('./package.json').name"`                                                                                  | `n8n-nodes-*` or `@<scope>/n8n-nodes-*` |
| Community keyword  | `node -p "require('./package.json').keywords.includes('n8n-community-node-package')"`                                       | `true`                                  |
| Shipped files      | `node -p "JSON.stringify(require('./package.json').files)"`                                                                 | `["dist"]`                              |
| `n8n` block paths  | `node -p "require('./package.json').n8n.nodes.concat(require('./package.json').n8n.credentials).join('\n')"` then `ls` each | every path exists **after** a build     |
| Nodes API version  | `node -p "require('./package.json').n8n.n8nNodesApiVersion"`                                                                | present (`1`)                           |
| CLI for provenance | `node -p "require('./node_modules/@n8n/node-cli/package.json').version"`                                                    | `>= 0.23.0`                             |
| Version            | `node -p "require('./package.json').version"`                                                                               | the version to be released              |

## B — codex file

Path: `nodes/Coolify/Coolify.node.json`, filename matching `Coolify.node.ts`.

| Check               | How                                                                                         | Expected                                                                                   |
| ------------------- | ------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `node` identifier   | compare with `name` in `Coolify.node.ts`                                                    | `<package name>.<node name>` → `@sinehypernova-0718/n8n-nodes-coolify.coolify`             |
| `nodeVersion`       | read `version` in `Coolify.node.ts` (`version: [1, 2]`, line ~406) and any `defaultVersion` | the `defaultVersion`, else the highest version, as a decimal string → `"2.0"` for `[1, 2]` |
| `codexVersion`      | read the file                                                                               | `"1.0"` — the file-format version, never the package version                               |
| Required keys       | read the file                                                                               | `node`, `nodeVersion`, `codexVersion`, `resources` all present                             |
| Documentation links | read the file                                                                               | `primaryDocumentation` and `credentialDocumentation` URLs non-empty                        |
| Shipped copy        | `pnpm run build` then read `dist/nodes/Coolify/Coolify.node.json`                           | identical `nodeVersion` / `codexVersion` — this is what npm publishes                      |

`nodeVersion` is **not** `package.json.version`. For `version: [1, 2]` with no
`defaultVersion`, n8n expects exactly `"2.0"`.

## C — version, changelog and README

| Check              | Command                                                                   | Expected                                              |
| ------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------- |
| Latest tag         | `git describe --tags --abbrev=0`                                          | `v<previous version>`                                 |
| Commits to release | `git log --oneline <tag>..HEAD`                                           | at least one — release-it sets `requireCommits: true` |
| Changelog block    | `grep -n "^## \[v<version>\]" CHANGELOG.md`                               | heading with compare link `<previous>...<version>`    |
| Changelog coverage | for each `git log --pretty=%H <tag>..HEAD`, `grep -q <hash> CHANGELOG.md` | every commit present with its hash link               |
| No stray block     | `grep -n "compare/v<version>...v<version>" CHANGELOG.md`                  | no empty self-compare heading                         |
| README history     | `grep -n "^### v<version>$" README.md`                                    | an entry exists for the version being released        |

A version block is only generated automatically once the version is committed, so an
upcoming release may legitimately have no block yet — report it, and let `after:bump`
generate it during the release.

## D — release configuration

| Check             | How                                                                         | Expected                                                                                                                                            |
| ----------------- | --------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hook keys         | read `.release-it.json`                                                     | colon form only: `before:init`, `after:bump`, `after:release` — release-it looks up `hooks[name.join(':')]` and silently ignores any other spelling |
| Changelog hook    | read `.release-it.json`                                                     | `after:bump` runs `pnpm run changelog`                                                                                                              |
| Publish ownership | read `.release-it.json`                                                     | `npm.publish: false` — CI publishes, not the local run                                                                                              |
| Git steps         | read `.release-it.json`                                                     | `commit`, `tag`, `push` true; `requireBranch: master`; `tagName: "v${version}"`                                                                     |
| Release notes     | run the `git.changelog` command with `${from}` replaced by the previous tag | linked commit bullets with no `# Changelog` boilerplate                                                                                             |

## E — publish workflow

`.github/workflows/publish.yml`:

| Check                   | Expected                                                                      |
| ----------------------- | ----------------------------------------------------------------------------- |
| Trigger                 | `on.push.tags: ['v*.*.*']` — a tag push publishes; a GitHub Release does not  |
| Provenance              | `permissions.id-token: write`                                                 |
| OIDC guard              | fails closed when npm is `< 11.5.1` (the npm CLI version guard)               |
| Tag/version guard       | fails when `v<package.json version>` differs from the tag                     |
| Already-published guard | skips when npm already serves the version                                     |
| No token path           | no `NPM_TOKEN` / `NODE_AUTH_TOKEN` anywhere; setup-node has no `registry-url` |
| Publish command         | `pnpm run release` with `RELEASE_MODE` and `NPM_CONFIG_ACCESS: public`        |

## F — tree, gates and what ships

| Check           | Command                                                  | Expected                                                |
| --------------- | -------------------------------------------------------- | ------------------------------------------------------- |
| Branch          | `git rev-parse --abbrev-ref HEAD`                        | `master`                                                |
| Clean tree      | `git status --porcelain`                                 | empty                                                   |
| Synced          | `git rev-list --left-right --count origin/master...HEAD` | `0 0`                                                   |
| Lint            | `pnpm run lint`                                          | `ESLint: No issues found`                               |
| Types           | `pnpm run typecheck`                                     | no errors                                               |
| Build           | `pnpm run build`                                         | `Build successful`                                      |
| Format          | `pnpm exec prettier --check <changed files>`             | formatted                                               |
| Packed contents | `npm pack --dry-run`                                     | `dist/`, `README.md`, `LICENSE.md`, `package.json` only |

## Report shape

```
Version:        <package version>  (previous tag <tag>)
Commits:        <n> — <subject> [<hash>], ...
Codex:          nodeVersion <observed> (expected <expected>) · codexVersion <observed>
Changelog:      <block present | generated at release> · <commits missing, if any>
README:         <entry present | missing>
Release config: <hooks valid | broken> · <publish owner>
Publish path:   <guards present | gaps>
Gates:          lint <ok> · typecheck <ok> · build <ok> · prettier <ok>
Blockers:       <list, or none>
```

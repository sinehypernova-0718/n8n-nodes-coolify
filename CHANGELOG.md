# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/)
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v0.5.0](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.4.0...v0.5.0)

### Merged

- feat(hetzner): add Hetzner resource operations [`#28`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/28)
- Add GitLab App resource [`#27`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/27)

### Commits

- docs: organize resource references and agent guidance [`35d8caa`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/35d8caa8abadef188ffacd7e98f802c64aa15517)
- docs: restore README introduction for v0.5.0 [`842b2e0`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/842b2e08b75425c0a15d04e7025e0b2b6629a6ed)

## [v0.4.0](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.3.1...v0.4.0) - 2026-12-22

### Merged

- feat: add GitHub Apps resource [`#26`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/26)
- feat(gitea-app): add list operation [`#25`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/25)
- chore(ci): publish to npm via OIDC trusted publishing [`#24`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/24)

### Commits

- docs(skills): add the release pipeline and readiness skill [`54d8115`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/54d81153992235cd15ddd43879ea70f65a972006)
- docs(release): defer changelog generation to release hook [`194ee03`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/194ee03d5d64003cd21eeb435c810e71bc455a59)
- Release 0.4.0 [`bbcbb4a`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/bbcbb4a335cdf7ef2cb5a7ee67e0fbc475402be0)
- fix: description of the node [`3cfb81c`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/3cfb81c6e5c86771d5125b7f6baf79ec85bd58b6)

## [v0.3.1](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.3.0...v0.3.1) - 2026-12-16

### Commits

- docs(release): prepare v0.3.1 changelog and version history [`0ae6f54`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/0ae6f54cda4ebf38681d86ab58c93a1c599c1b5e)
- Release 0.3.1 [`aa6d300`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/aa6d300ca5906aca8d8914b7eb8dc94ee21e62a0)
- fix(release): repair the release-it hooks and the github release notes [`6102bc7`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/6102bc7b47b599ffd142045a3adb487d19f83397)
- fix(codex): match the node version the codex file declares [`37cbc15`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/37cbc1580376f4e5fc1d3a9094785dbf390f79d7)

## [v0.3.0](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.2.0...v0.3.0) - 2026-12-13

### Merged

- feat(dns): add DNS resource with application and service DNS operations [`#23`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/23)
- feat(digitalocean): add DigitalOcean resource operations [`#22`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/22)

### Commits

- docs(release): prepare v0.3.0 changelog and version history [`bcaa844`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/bcaa84460c095d911d1e38aae9fd70be472271af)
- fix(digitalocean,dns): send instant_validate explicitly, group DNS optionals, enforce hostname limits [`7e955e6`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/7e955e695a7dc6a3d927b7b189e5cc9da9f96657)
- fix release workflow [`9db3289`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/9db328958d0475d9d259ce42c0bb306ab9a76b62)
- fix(deployment): bound service database discovery [`de20782`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/de20782d1640c8a1dd111786f763efae388694e8)
- Release 0.3.0 [`9a7f910`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/9a7f9101fb661bed210d6fb4ff25fba030b5e75e)

## [v0.2.0](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.1.4...v0.2.0) - 2026-11-24

### Merged

- feat(destination): add the Destination resource and a typecheck script [`#21`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/21)
- feat(deployment): add the Deployment resource with five operations [`#20`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/20)

### Commits

- chore: format the repo [`798be87`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/798be87c4e620f430f5bff591a337b69a0ece798)
- docs(memory): add resource verification playbook and update memory graph [`6e67af2`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/6e67af21998293427c927a658d85ad7349cb8f0f)
- Add .serena config [`986575f`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/986575faa8831688b8d7df6c73a57748179c3b21)
- docs: add serena core map and release chores documentation [`4758f13`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/4758f13c2220f9ee6e1c58f1786decfb2b3fa5bb)
- docs: update changelog and readme for v0.2.0 release [`7212c0b`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/7212c0bcff1e6a4064dba0057039f0ed56511af6)
- Release 0.2.0 [`6fcb775`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/6fcb77528dca934392d06a9efee92c912bb18550)

## [v0.1.4](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.1.3...v0.1.4) - 2026-11-06

### Commits

- feat(node): expose Coolify entities through n8n resource locators [`bbfd80e`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/bbfd80e3273d5a349e87a0bf008a8704f31850fc)
- fix(node): resolve v2 release blockers in parameter handling [`5e9c21d`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/5e9c21dbfcf66952d82cd56d6edf184056017015)
- fix(audit-event): implement automatic pagination and return individual items [`596d54a`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/596d54a617694932b8fbfb76d0aff0a9cb805b3f)
- Remove Coolify operation notice banners [`64efd26`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/64efd26ea89411b62d478aea820d583e33b033f1)
- fix(node): bound audit event pagination and correct parameter docs [`8c2027e`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/8c2027e20e1ec5bcdb830431b1c82cbf46b2bbe1)
- fix(node): refine audit event pagination page cap [`273c2da`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/273c2dace2cfeaf7179146c4a550c88921ac7391)
- fix(metadata): restrict codex aliases to Coolify-specific terms [`bd0729f`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/bd0729f0178e7e2bb510c4b3c46ff76465b5139e)
- chore: update changelog and README for v0.1.4 release [`ad9ba7c`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/ad9ba7cc3aa3102bb6249c6f58fbe95fc5658b4b)
- fix: group audit event list filters [`e79a70e`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/e79a70e7c4f01854bd2f5d66e48fd28749941d74)
- Release 0.1.4 [`a9c6609`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/a9c6609df50cdb03567e63b21688a3e7d0f9c385)

## [v0.1.3](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.1.2...v0.1.3) - 2026-11-04

### Merged

- docs(release): prepare v0.1.3 changelog and version history [`#15`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/15)
- docs(agents): drop references to removed test suites and test commands [`#14`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/14)
- feat(database): add the Database resource with 17 operations [`#13`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/13)
- fix(codex): repair the Coolify node metadata alias list and remove vitest dependency [`#12`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/12)

### Commits

- Release 0.1.3 [`3e4603e`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/3e4603e8b88b19b9ce575598e757a25b74f6ed54)

## [v0.1.2](https://github.com/sinehypernova-0718/n8n-nodes-coolify/compare/v0.1.1...v0.1.2) - 2026-10-24

### Merged

- feat: add Cloud Tokens resource [`#11`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/11)

### Commits

- docs(readme): document the Cloud Token resource and correct the release history [`fcd5790`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/fcd57905b101c70707d7f5bcdbdd54c2bc3eb491)
- fix(requests): encode path segments through a shared helper [`10f2aad`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/10f2aad02fd4c9025ce2ab32a3837f7a99de5559)
- fix(cloud-token): render the cloud provider as a proper options control [`bb2f4e2`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/bb2f4e2f6bc8e773fde9b7d4b034596edc32a364)
- docs(contracts): correct the verified Coolify release and the backup retention unit [`db03d99`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/db03d99eee340e4d743addbbfdc00c238bf26635)
- Release 0.1.2 [`a112c2c`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/a112c2c155f1b99a496ee1632d8448af19d6f1fc)

## v0.1.1 - 2026-10-23

### Merged

- feat(cloud-init-scripts): add the Cloud Init Script resource with its five operations [`#10`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/pull/10)

### Commits

- chore: Bootstrap the project [`e5c4b5a`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/e5c4b5a4b9f194877cbc1334d5af13ae361a58b0)
- Initial commit [`f17c168`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/f17c168b18083c37e543d4082e9b3998efc04edf)
- feat(applications): add the request builders of the Applications resource [`4865d69`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/4865d698f14dba1256cb9347ff760f7480980e65)
- style: apply the repository formatter to the configuration and documentation files [`f3a497d`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/f3a497d643b499b70816c3b2390f26de4718cf8f)
- feat(applications): describe the Applications resource in the node editor [`d21d752`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/d21d752c7b03fe17ccb5dc7b914d24ff775c9dfc)
- feat(api): handle Coolify rate limits in the shared transport [`5a1916c`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/5a1916cf53c6a76b22d8f11f7bd47246d466b432)
- feat(applications): render the optional application fields as collections [`c4c1664`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/c4c16645937d67f5dd9d8f3f913b9a17d58c8f87)
- feat: expose application settings, bounded-field validation, S3 backup destinations, path-encoded identifiers, and hardened README [`57faafe`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/57faafe9f8ef5f64bfb8057e7e0ad33d98ed97f6)
- feat(audit-events): add the Audit Event resource with the List operation [`34b9399`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/34b9399e83169fc4f878e7378221a5cfd759af1a)
- feat(applications): describe the lifecycle operations in the node editor [`b4a045a`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/b4a045a4c66e6f53485ebd72540d120adbbd46f1)
- feat(applications): add the field contract of the application update endpoint [`00ad45f`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/00ad45f6dd18e6f8b127ae5ad0fb69e79e2b9380)
- docs(readme): align the README with the community-node README pattern [`2edce31`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/2edce31a3aa047689aba1695918d1de4fce9dbf4)
- test(applications): cover the lifecycle request builders and their description [`c0873ac`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/c0873ac9d2c9d65571a82ac2510baf3c06b37562)
- feat(docs): add engineering playbook for repository guidelines [`937640e`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/937640e8d34eac98aa0c438cd6a07e029ccdd72e)
- fix(api): detect n8n transport errors when classifying a failed request [`9ca4aa7`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/9ca4aa7e4714fcce082571bb60a9da3631be826c)
- feat(applications): add the request builders of the lifecycle operations [`ee47536`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/ee4753688afa99f8b43e9fcf4b80a02ce54d52ee)
- docs: document the resource, request and field contract conventions [`52e5402`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/52e540288b3470ea3f00fe03efa8f5b152296ebf)
- fix(applications): encode the custom labels as base64 [`6bece8a`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/6bece8afcb425a4e78f4f20b859b4ccd0c09c34d)
- feat(credentials): test the canonical Coolify team endpoint [`9265f87`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/9265f87228bc4dc1c7247d149931f765f171a19c)
- docs(AGENTS): sync MCP orchestration with Code Mode; add shell tooling rule [`51e6590`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/51e6590c51299d7fd25303ad8e24d65567f85ddc)
- docs(README): add v0.1.0 version history entry [`0107be9`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/0107be9146c8c1f5fc4592888e5405bf8cb6739e)
- Release 0.1.1 [`304c080`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/304c0802fcc0cad70e7b119ccabab36027208954)
- style(credentials): reformat the credential test failure messages [`e18f197`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/e18f1977737dad81f0f8c514b7226b8cd035e110)
- feat(api): handle Coolify rate limits in the shared transport [`b8b5705`](https://github.com/sinehypernova-0718/n8n-nodes-coolify/commit/b8b570566fcce59a4549a7a203822739d343f425)

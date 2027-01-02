<p align="center">
  <img src="n8n-logo-black-accent.svg" width="200" alt="n8n" />
</p>

<h1 align="center">n8n-nodes-coolify</h1>

<p align="center">
  A community-built <a href="https://coolify.io/">Coolify</a> integration for <a href="https://n8n.io/">n8n</a>.
</p>

<p align="center">
  <i>Automate Coolify workflows, from application management to preview deployments.</i>
</p>

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/reference/license/) workflow automation platform.

**@sinehypernova-0718/n8n-nodes-coolify** brings Coolify API operations into n8n workflows, letting you work with Coolify resources through the workflow editor instead of manually constructing API requests.

## Features

- Manage applications, databases, deployments, destinations, and related team resources.
- Create servers through DigitalOcean and Hetzner provider integrations.
- Authenticate with a Coolify API token and a configurable Coolify API base URL.
- Use resource and operation selectors, resource locators, and standard n8n execution data.
- Handle rate limits and transient failures through a shared transport that retries only requests safe to repeat.

## Installation

In n8n, open **Settings → Community Nodes**, choose **Install**, and enter:

```text
@sinehypernova-0718/n8n-nodes-coolify
```

Follow the [n8n community node installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) for deployment-specific requirements. Community node installation may be restricted by your n8n administrator.

## Credentials / Authentication

Create a **Coolify API** credential with your instance's API base URL and an API token. The base URL must include `/api/v1`; the token is sent as a Bearer token and needs at least the `read` permission for the credential test. Individual operations may need additional abilities or team access.

See [Authentication](AUTHENTICATION.md) for setup, permissions, and access requirements.

## Supported Resources

| Resource          | Implemented operations | Reference                                             |
| ----------------- | ---------------------- | ----------------------------------------------------- |
| Application       | 42                     | [Applications](resources/APPLICATIONS.md)             |
| Audit Event       | 1                      | [Audit Events](resources/AUDIT-EVENTS.md)             |
| Cloud Init Script | 5                      | [Cloud Init Scripts](resources/CLOUD-INIT-SCRIPTS.md) |
| Cloud Token       | 6                      | [Cloud Tokens](resources/CLOUD-TOKENS.md)             |
| Database          | 17                     | [Databases](resources/DATABASES.md)                   |
| Deployment        | 5                      | [Deployments](resources/DEPLOYMENTS.md)               |
| Destination       | 6                      | [Destinations](resources/DESTINATIONS.md)             |
| DigitalOcean      | 5                      | [DigitalOcean](resources/DIGITALOCEAN.md)             |
| DNS Record        | 9                      | [DNS Records](resources/DNS-RECORDS.md)               |
| Gitea App         | 1                      | [Gitea Apps](resources/GITEA-APPS.md)                 |
| GitHub App        | 6                      | [GitHub Apps](resources/GITHUB-APPS.md)               |
| GitLab App        | 4                      | [GitLab Apps](resources/GITLAB-APPS.md)               |
| Hetzner           | 7                      | [Hetzner](resources/HETZNER.md)                       |

Operation names and parameters are version-dependent. Each reference page describes the operations currently implemented by this package.
When a resource is added, add its reference as a Markdown file in `resources/` and link it from this table.

## Guides

- [Getting started](GETTING-STARTED.md) — install the node, configure credentials, and run a first operation.
- [Authentication](AUTHENTICATION.md) — configure tokens, permissions, and instance access.
- [Examples](EXAMPLES.md) — practical multi-step workflow patterns.
- [Troubleshooting](TROUBLESHOOTING.md) — investigate credential, permission, and API errors.

## Requirements and Compatibility

- n8n community node support and a Coolify instance with API v1 access.
- Coolify API tokens and operations can have instance-version-specific requirements. SQLite database creation requires Coolify 4.4.0 or later; Gitea App listing requires 4.7.0 or later; GitHub App operations require 4.7.13 or later. The exact minimum version for every other endpoint is not verified here.
- Some request fields follow newer Coolify 4.x API contracts and may not be accepted by older instances. See [Compatibility and limitations](GETTING-STARTED.md#compatibility-and-limitations) and the resource references.
- Package: `@sinehypernova-0718/n8n-nodes-coolify` v0.5.0. The package declares `n8n-workflow` as a peer dependency.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for release history.

### v0.5.0

- Add GitLab App resource operations.
- Add Hetzner resource operations.

## License

[MIT](LICENSE.md). This is an independent community project and is not an official Coolify or n8n product.

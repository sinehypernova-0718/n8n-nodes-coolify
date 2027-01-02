# Getting Started

This guide covers installing the community node, configuring a Coolify credential, and making a first read request.

## Requirements

- An n8n instance where community nodes can be installed.
- A Coolify instance with API access enabled.
- A Coolify API token with at least the `read` permission.

## Install the node

1. In n8n, open **Settings → Community Nodes**.
2. Select **Install** and enter `@sinehypernova-0718/n8n-nodes-coolify`.
3. Accept the installation prompt and wait for n8n to finish.
4. Open a workflow and add the **Coolify** node.

If the community node screen is unavailable, check the [n8n installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) and your instance's administrator policy.

## Create a credential and run a first request

1. In the node, select **Create New** for the **Coolify API** credential.
2. Enter the API base URL. Coolify Cloud uses `https://app.coolify.io/api/v1`; self-hosted instances use their own URL ending in `/api/v1`.
3. Enter a Coolify API token. The credential test calls `GET /team`, so the token needs `read` access.
4. Select the **Application** resource and **List** operation.
5. Execute the node and inspect the returned application data.

For detailed token and permission guidance, see [Authentication](AUTHENTICATION.md). For a first workflow beyond listing applications, see the [Applications](resources/APPLICATIONS.md) and [Deployments](resources/DEPLOYMENTS.md) references; the [README resource table](README.md#supported-resources) links to every supported resource.

## Compatibility and limitations

This package uses Coolify API v1. Endpoint and field availability depends on the Coolify release running at the configured base URL. The credential test's `GET /team` endpoint is documented in the credential implementation as available from Coolify 4.3.0. SQLite database creation requires Coolify 4.4.0 or later; Gitea App listing requires 4.7.0 or later; GitHub App operations require 4.7.13 or later. These are known endpoint-specific minimums, not a verified minimum for the whole integration.

The package's request contracts were aligned with documented Coolify 4.x API contracts. Older instances may reject fields or endpoints that were added later. The deployment reference also records a deliberately omitted newer `cancel_previous` parameter, and the destination reference documents request constraints that differ from the published OpenAPI schema.

The node returns API response objects as n8n items. Audit Event listing is the exception: it paginates and emits each event as an item. A `Continue On Fail` error output preserves API response body fields when available and adds an `error` field.

## Development

The repository uses Node.js 22 or newer and pnpm 12.4.2. Install dependencies with `pnpm install`; available scripts include `pnpm run dev`, `pnpm run build`, `pnpm run lint`, and `pnpm run typecheck`. Release and publishing details are maintained in the repository workflow and are not needed to use the installed node.

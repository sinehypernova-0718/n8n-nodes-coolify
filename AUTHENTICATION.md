# Authentication

The node uses the **Coolify API** credential. n8n sends the configured access token as `Authorization: Bearer …` and includes `Accept: application/json` on API requests.

## Credential fields

| Field        | Value                                                                                                              |
| ------------ | ------------------------------------------------------------------------------------------------------------------ |
| Base URL     | Coolify API base URL including `/api/v1`. Default: `https://app.coolify.io/api/v1`. A trailing slash is tolerated. |
| Access Token | API token created in Coolify under **Keys & Tokens**. Keep it private.                                             |

The credential is tested with `GET /team`, the endpoint for the team associated with the token. The test requires `read` access; a deploy-only token cannot pass it. See Coolify's [API authorization](https://coolify.io/docs/api/authorization) and [API token guide](https://coolify.io/docs/core/security/credentials/api-tokens).

## Permissions and access

Token abilities, team role, instance settings, and IP allowlists can each affect access. Minimum access depends on the operation:

- `read` is required by the credential test and read operations.
- `deploy` is needed for deployment, rollback, preview deployment, and database lifecycle actions. Database creation or update that starts/restarts a database or changes public access can also need it.
- `read:sensitive` or `root` is needed for application and database logs, deployment logs, and sensitive values such as passwords, connection URLs, and script content. Team authorization policies still apply.
- Audit Event and Cloud Init Script access is restricted to team admins and owners. Listing DNS zones also requires admin or owner access.
- Some operations require write access or provider-specific access beyond these examples. Check the operation description and the API error returned by Coolify.

On a self-hosted instance, an administrator must enable API access for the team, and the calling IP must be allowlisted if the instance uses an IP allowlist.

## Error clues

- **400**: Coolify rejected the request or a parameter combination. Check the operation's required fields and current resource state.
- **401**: The token is missing, invalid, expired, revoked, or its owner is no longer in the token's team.
- **403**: The token lacks an ability or team access, API access is disabled, or the caller is not allowlisted.
- **404 on credential test**: Confirm the base URL includes `/api/v1` and that the instance supports `GET /team` (Coolify 4.3.0 or newer according to the credential implementation).

The shared transport preserves Coolify's status, message, and response body in n8n errors. Never share a token in workflow exports, screenshots, logs, or issue reports.

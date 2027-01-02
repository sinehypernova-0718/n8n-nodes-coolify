# Troubleshooting

## Credential test fails

- For **400**, check the base URL and confirm the token was copied completely.
- For **401**, create or select a valid token and confirm its owner remains a member of the token's team.
- For **403**, confirm `read` access, team membership, API access on self-hosted Coolify, and any configured IP allowlist.
- For **404**, confirm the base URL includes `/api/v1` and the instance supports `GET /team` (Coolify 4.3.0 or newer according to the credential implementation).

The base URL must point to the API root, such as `https://coolify.example.com/api/v1`. A trailing slash is tolerated.

## Operation returns 403

The credential test proves only that the token can read its team. Some operations require the `deploy` ability, `read:sensitive` or `root`, or a team admin/owner role. Check [Authentication](AUTHENTICATION.md) and the relevant resource reference for operation-specific access.

## Operation returns 400, 409, or 422

These statuses are surfaced immediately with Coolify's message and response body. Check required identifiers and field combinations, then verify the resource's current state. Common examples include:

- Starting an already running database, stopping a stopped one, or requesting logs without a running database container ([Databases](resources/DATABASES.md)).
- Creating a public database without a valid port ([Databases](resources/DATABASES.md)).
- Deleting a destination still used by applications, services, or databases ([Destinations](resources/DESTINATIONS.md)).
- Replacing a DNS conflict after the conflicting record has changed ([DNS Records](resources/DNS-RECORDS.md)).
- Using a field unsupported by the running Coolify version or database engine.

## A field or operation is missing or rejected

Confirm the installed package version and compare the operation reference with your Coolify version. Some features have known minimum versions: SQLite creation (4.4.0), Gitea App listing (4.7.0), and GitHub App operations (4.7.13). The minimum version for all remaining endpoints has not been verified, and newer request fields can be rejected by older instances.

## Rate limits and retries

The limit is never hardcoded; the transport follows Coolify's response headers. Safe reads retry HTTP 408, 429, 500, 502, 503, and 504, plus recognized transient connection failures. A write is not automatically retried unless its request is explicitly safe to repeat, because a 429 alone does not prove repeating a write is harmless.

Wait precedence is `Retry-After`, then `X-RateLimit-Reset`, then exponential backoff with jitter. There are at most three additional attempts. A server-mandated wait above the internal 60-second budget fails instead of retrying early; the backoff wait is capped internally at 30 seconds. Each request has a 30-second timeout. These limits are internal and have no node-level settings. See Coolify's [rate limit documentation](https://coolify.io/docs/api/rate-limits).

## Need more detail

Use the operation's editor description and the matching reference in the [resource index](README.md#supported-resources). API failures retain the Coolify status, message, and response body in the n8n error. Remove tokens and other secrets before sharing diagnostic output.

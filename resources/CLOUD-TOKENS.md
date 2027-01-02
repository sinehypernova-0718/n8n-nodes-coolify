# Cloud Tokens

The Cloud Token resource manages team credentials that Coolify uses with supported cloud providers.

## Supported operations

| Operation | Purpose                                       |
| --------- | --------------------------------------------- |
| List      | List the team's cloud provider tokens.        |
| Get       | Retrieve a token record by UUID.              |
| Create    | Validate and register a provider token.       |
| Update    | Rename a token by UUID.                       |
| Delete    | Delete a token by UUID.                       |
| Validate  | Check a saved token against its provider API. |

## Parameters and behavior

The API accepts provider values `hetzner`, `digitalocean`, `vultr`, and `hostinger`. A token value is validated before storage and is not returned by the API afterward. Update changes the name only; it cannot replace the provider token value. A token in use by a server cannot be deleted.

Only team admins and owners can use this resource. The provider token itself is sensitive and should not be included in workflow output or diagnostic reports.

## API endpoints

The operation routes use `/cloud-tokens`, `/cloud-tokens/{uuid}`, and `/cloud-tokens/{uuid}/validate`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

# DNS Records

The DNS Record resource manages Cloudflare records for saved application and service domains and lists DNS zones available to team Cloudflare tokens.

## Supported operations

| Operation                                                  | Purpose                                                                       |
| ---------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Create Application DNS Record; Create Service DNS Record   | Create a record for a saved application or service domain.                    |
| Get Application DNS; Get Service DNS                       | Read the resource's DNS status, server addresses, and managed domain records. |
| List DNS Zones                                             | List DNS zones available to the team's Cloudflare tokens.                     |
| Release Application DNS Record; Release Service DNS Record | Release a managed record for a hostname no longer used by the resource.       |
| Replace Application DNS Record; Replace Service DNS Record | Point a conflicting record to the resource's server.                          |

## Parameters and behavior

Create adopts an existing record with the same address. If another record uses the hostname, Coolify returns HTTP 409. With Continue On Fail enabled, the output retains response body fields and can be passed to the matching Replace operation.

Replace succeeds only while the conflicting record still has the value reported by the conflict. If it has changed, the API returns HTTP 400. Release deletes the Cloudflare record only when the explicit delete-record switch is enabled, Coolify created the record, it has not changed, and no other resource uses the hostname. Hostnames are validated locally against the limits documented by the node's fields.

List DNS Zones requires team admin or owner access.

## API endpoints

Routes include `POST` and `GET /applications/{uuid}/dns`, `POST /services/{uuid}/dns`, corresponding `/dns/replace` routes, resource-specific `DELETE …/dns/{hostname}` routes, and `GET /dns/zones`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

The exact minimum Coolify version for the DNS routes is not verified here. The resource depends on Coolify's configured Cloudflare provider tokens and saved domains.

# Examples

These patterns use operations exposed by the node. Configure a Coolify credential on each node, then map resource identifiers from prior node output or use the node's resource locator where available. Exact fields depend on the selected operation; use the resource reference and the n8n editor for its parameter contract.

## List applications and inspect one

1. Add **Coolify → Application → List**.
2. Use its returned UUID in **Application → Get** (or choose the application with the locator).
3. Pass the response to downstream workflow logic or an output node.

The node returns API response data as n8n items. Do not assume a fixed response schema beyond the fields returned by the Coolify instance.

## Deploy an application after an update

1. Use **Application → Update** to change the selected application settings.
2. Use **Deployment → Deploy** with the application's UUID.
3. Use **Deployment → Get** with the deployment UUID returned by the deploy request to inspect status.

Deploy queues work and returns a deployment UUID; it does not wait for completion. The token needs the `deploy` ability. Deployment can also target a service, database, or tag; a pull request ID targets a preview deployment and cannot be combined with a tag. See [Deployments](resources/DEPLOYMENTS.md).

## Create a database and check its logs

1. Choose a database engine under **Database → Create** and provide the project, server, and environment selectors required by that operation.
2. Capture the created database UUID.
3. Use **Database → Get** to inspect its returned details, then **Database → Get Logs** when it has a running container.

Creating a public database requires a valid public port. Sensitive values and logs need `read:sensitive` or `root` access. Database creation and access rules vary by engine; see [Databases](resources/DATABASES.md).

## Resolve a DNS record conflict

1. Run **DNS Record → Create Application DNS Record** or **Create Service DNS Record** for a saved domain.
2. If Coolify reports a hostname conflict, enable **Continue On Fail** to retain response-body data in the failed item.
3. Feed the conflict details into the matching **Replace … DNS Record** operation, then review the result.

Replace only proceeds while the conflicting record still has the value reported by the conflict. Release operations delete a Cloudflare record only when the explicit delete flag is on and the record is managed, unchanged, and no longer used. See [DNS Records](resources/DNS-RECORDS.md).

## Process audit events

Use **Audit Event → List** with **Return All** to page through the matching events, or turn it off and set **Limit**. Each event is emitted as its own n8n item. The operation enforces a 100,000-event safety cap for Return All and requires team admin or owner access; sensitive event fields require `read:sensitive` or `root`. See [Audit Events](resources/AUDIT-EVENTS.md).

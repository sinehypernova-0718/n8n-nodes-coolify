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

## ✨ Features

- **Coolify API v1 integration** — interact with the Coolify REST API directly from n8n workflows.
- **Coolify minimum version** — GitHub App operations require Coolify [v4.7.13](https://github.com/coollabsio/coolify/releases/tag/v4.7.13) or later.
- **API token authentication** — authorize API requests with a Coolify API token sent as a bearer token.
- **Native n8n interface** — select resources, operations, and parameters through the workflow editor.
- **Application management** — 42 operations on the `Application` resource, including creation, lifecycle, environment variables, storages, backups, destinations, and tags.
- **Audit events** — list the team audit events on the `Audit Event` resource, paginated and filterable.
- **Cloud init scripts** — create, read, update, and delete the reusable cloud init scripts of the team on the `Cloud Init Script` resource.
- **Cloud tokens** — list, inspect, create, rename, delete, and validate the cloud provider tokens of the team on the `Cloud Token` resource.
- **GitHub Apps** — create, update, delete, list, and load repositories and branches for GitHub App sources.
- **GitLab Apps** — create, update, delete, and list GitLab App sources. Verified against Coolify v4.7.13.
- **Deployments** — deploy applications, services and databases, and cancel, get or list the deployments of a team on the `Deployment` resource.
- **Destinations** — create, read, update, delete and list the Docker network destinations of a team on the `Destination` resource.
- **Preview deployments** — open, list, inspect, and delete preview deployments for pull requests.
- **Rate-limit aware transport** — one shared transport that honours the server's rate-limit headers and retries only requests that are safe to repeat.

## 📁 Repository Structure

```text
n8n-nodes-coolify/
├── credentials/
│   └── CoolifyApi.credentials.ts
├── nodes/
│   └── Coolify/
│       ├── Coolify.node.ts
│       ├── Coolify.node.json
│       ├── descriptions/
│       │   ├── Application/
│       │   │   ├── ApplicationDescription.ts
│       │   │   ├── applicationCreateFields.ts
│       │   │   ├── applicationFieldProperties.ts
│       │   │   ├── applicationUpdateFields.ts
│       │   │   ├── storageBackupScheduleFields.ts
│       │   │   └── index.ts
│       │   ├── AuditEvent/
│       │   ├── CloudInitScript/
│       │   ├── CloudToken/
│       │   ├── Database/
│       │   ├── Deployment/
│       │   ├── Destination/
│       │   └── index.ts
│       ├── requests/
│       │   ├── application/
│       │   │   ├── <operation>.ts
│       │   │   └── index.ts
│       │   ├── auditEvent/
│       │   ├── cloudInitScript/
│       │   ├── cloudToken/
│       │   ├── database/
│       │   ├── deployment/
│       │   ├── destination/
│       │   ├── types.ts
│       │   └── index.ts
│       └── shared/
│           ├── apiRequest.ts
│           └── rateLimit.ts
├── icons/
│   └── coolify.svg
├── package.json
├── README.md
├── CHANGELOG.md
└── LICENSE.md
```

### Architecture

- **`credentials/`** — defines the Coolify API credential used to authenticate requests.
- **`descriptions/`** — contains the resource and operation definitions displayed in the n8n editor. Its `index.ts` explicitly exports the descriptions consumed by the main node.
- **`requests/<resource>/`** — contains the request builders of a resource; the node implements the `application`, `auditEvent`, `cloudInitScript`, `cloudToken`, `database`, `deployment` and `destination` resources.
- **`requests/<resource>/<operation>.ts`** — keeps individual API request builders in separate operation-specific modules, such as `list.ts`, `get.ts`, `createPublic.ts`, and `update.ts`.
- **Resource `index.ts` files** — explicitly export the request builders belonging to each resource.
- **`requests/index.ts`** — re-exports the resource-level barrels, providing a single import entry point for request modules.
- **`shared/apiRequest.ts`** — the single authenticated transport. It shapes the request, attaches the bearer token, applies the retry policy, and converts failures into n8n errors.
- **`shared/rateLimit.ts`** — the rate-limit and retry policy, kept free of `n8n-workflow` imports so it can be unit-tested in isolation.
- **`Coolify.node.ts`** — defines the n8n node and coordinates operation execution, authenticated HTTP requests, retries, and error handling.

The architecture separates editor-facing configuration from API request construction and execution. Resource descriptions define the available operations and parameters, while request modules build operation-specific requests. The main node remains responsible for invoking authenticated HTTP requests through n8n's credential-aware helpers and handling execution results.

Explicit exports keep imports predictable and avoid unnecessary wildcard exports. The resource-specific modules remain independent, while the barrel files provide convenient entry points without introducing another execution layer.

Additional resources can follow the same structure, with their own descriptions and operation-specific request modules. This allows the integration to expand without requiring a redesign of the existing architecture.

## 📦 Installation

Install the package through your n8n instance using the community node installation interface.

1. Open your n8n instance.
2. Navigate to **Settings → Community Nodes**.
3. Select **Install**.
4. Enter the package name `@sinehypernova-0718/n8n-nodes-coolify`.
5. Review and accept the installation confirmation.
6. Once installation completes, open a workflow and search for the Coolify node.

For detailed instructions, see the [n8n community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/).

> **Note:** The package name entered during installation must match the name under which this project is published to npm (`@sinehypernova-0718/n8n-nodes-coolify`). Community node installation availability also depends on your n8n deployment configuration and administrator policies.

## ⚙️ Operations

The Coolify node exposes the supported Coolify API operations through n8n's resource and operation selectors. The available operations and parameters depend on the installed package version.

### Application

The node exposes twelve resources — **Application**, with 42 operations, **Audit Event**, with the List operation, **Cloud Init Script**, with 5 operations, **Cloud Token**, with 6 operations, **Database**, with 17 operations, **Deployment**, with 5 operations, **Destination**, with 6 operations, **DigitalOcean**, with 5 operations, **DNS Record**, with 9 operations, **Gitea App**, with the List operation, **GitHub App**, with 6 operations, and **GitLab App**, with 4 operations. GitHub App operations require Coolify v4.7.13 or later. The other Coolify resources (services, servers, projects) are not exposed yet.

Every operation is sent through the shared transport, so the rate limit and retry policy described below applies to all of them: reads are retried when the server reports a transient failure, writes are never repeated automatically.

#### Reading applications

| Operation              | Description                                                     |
| ---------------------- | --------------------------------------------------------------- |
| `List`                 | List the applications of the team, optionally filtered by a tag |
| `Get`                  | Get a single application by UUID                                |
| `List Tags`            | List the tags of an application                                 |
| `List Rollback Images` | List the images an application can be rolled back to            |

#### Environment variables

| Operation            | Description                                                    |
| -------------------- | -------------------------------------------------------------- |
| `List Envs`          | List the environment variables of an application               |
| `Create Env`         | Create an environment variable on an application               |
| `Update Env`         | Update an environment variable of an application               |
| `Update Envs (Bulk)` | Update several environment variables of an application at once |
| `Delete Env`         | Delete an environment variable of an application               |

> **Note:** `Update Env` and `Update Envs (Bulk)` send the flags `is_preview`, `is_literal`, `is_multiline` and `is_shown_once` with the values the API applies by default, so a flag that is not part of the request is reset. Send every flag that the variable should keep.

#### Storages

| Operation        | Description                         |
| ---------------- | ----------------------------------- |
| `List Storages`  | List the storages of an application |
| `Create Storage` | Create a storage for an application |
| `Update Storage` | Update a storage of an application  |
| `Delete Storage` | Delete a storage of an application  |

#### Backups

| Operation                        | Description                                                                                      |
| -------------------------------- | ------------------------------------------------------------------------------------------------ |
| `Set Storage Backup Schedule`    | Create or replace the backup schedule of a storage                                               |
| `Run Storage Backup`             | Queue an immediate backup of a storage                                                           |
| `Delete Storage Backup Schedule` | Delete the backup schedule of a storage, together with its existing local and S3 backup archives |

> **Note:** `Delete Storage Backup Schedule` removes the backup archives that already exist with the schedule, locally as well as in S3.

#### Destinations

| Operation            | Description                                        |
| -------------------- | -------------------------------------------------- |
| `List Destinations`  | List the destinations of an application            |
| `Add Destination`    | Attach an additional destination to an application |
| `Remove Destination` | Detach a destination from an application           |

#### Preview deployments

| Operation                   | Description                                                                                     |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| `Create Preview Deployment` | Open a preview deployment for a pull request and queue its deployment                           |
| `List Preview Deployments`  | List the preview deployments of an application                                                  |
| `Get Preview Deployment`    | Get a preview deployment by pull request ID                                                     |
| `Update Preview Domains`    | Replace the domains of a preview deployment                                                     |
| `Delete Preview Deployment` | Delete a preview deployment, cancel its running deployments and remove its volumes and networks |

> **Note:** `Update Preview Domains` replaces the domains instead of merging them: a domain that is not part of the request is removed, and a Docker Compose service that is not listed loses its domain. Removing every domain is a separate, explicit switch.

#### Logs

| Operation                      | Description                                    |
| ------------------------------ | ---------------------------------------------- |
| `Get Application Logs`         | Get the container logs of an application       |
| `Get Preview Application Logs` | Get the container logs of a preview deployment |

> **Note:** both log operations need a token with the `read:sensitive` or the `root` ability.

#### Tags

| Operation    | Description                      |
| ------------ | -------------------------------- |
| `Create Tag` | Add a tag to an application      |
| `Delete Tag` | Remove a tag from an application |

#### Creating applications

| Operation                           | Description                                                          |
| ----------------------------------- | -------------------------------------------------------------------- |
| `Create (Public)`                   | Create an application from a public Git repository                   |
| `Create (Private - GH App)`         | Create an application from a private repository through a GitHub App |
| `Create (Private - Deploy Key)`     | Create an application from a private repository through a deploy key |
| `Create (Dockerfile Without Git)`   | Create an application from a Dockerfile                              |
| `Create (Docker Image Without Git)` | Create an application from a prebuilt Docker image                   |

> **Note:** the creation operations can queue a deployment right away. That needs a token with the `deploy` ability, and the server needs a destination it can host the application on.

#### Lifecycle

| Operation  | Description                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| `Start`    | Start an application by UUID                                                                           |
| `Stop`     | Stop an application by UUID                                                                            |
| `Restart`  | Restart an application by UUID                                                                         |
| `Update`   | Update the settings of an application, only the settings that are filled in are changed                |
| `Clone`    | Clone an application to another destination of the team                                                |
| `Migrate`  | Migrate an application to another destination, the application is stopped and has to be deployed again |
| `Move`     | Move an application to another environment, the running containers are not affected                    |
| `Rollback` | Queue a rollback deployment of an application to a previous image                                      |
| `Delete`   | Delete an application by UUID                                                                          |

> **Note:** `Migrate` stops the application and only transfers the volume data when both servers are managed by Coolify, so the application has to be deployed again after it completes. `Rollback` needs a token with the `deploy` ability. `Delete` removes the configuration and the volumes of the application as well, the switches of the operation control that.

### Audit Event

#### Reading audit events

| Operation | Description                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------- |
| `List`    | List the audit events of the team, newest first, with automatic pagination and optional filters |

> **Note:** `Return All` follows the Coolify paginator and returns every matching event as an individual item, up to a safety limit of 100,000 events; `Limit` returns at most the requested number. Each page is validated before it is appended, and malformed or inconsistent pagination metadata fails the request instead of returning a partial result. Only team admins and owners can view audit events, a token without that access is expected to receive HTTP 403. Actor e-mail, token, metadata, changes, IP address and user agent are returned only for tokens with the `read:sensitive` or the `root` ability.

### Cloud Init Script

#### Managing cloud init scripts

| Operation | Description                                                                        |
| --------- | ---------------------------------------------------------------------------------- |
| `List`    | List the cloud init scripts of the team, newest first                              |
| `Get`     | Get a cloud init script by UUID                                                    |
| `Create`  | Create a cloud init script with a name and its content                             |
| `Update`  | Update a cloud init script by UUID, only the fields that are filled in are changed |
| `Delete`  | Delete a cloud init script by UUID, the deletion is permanent                      |

> **Note:** the list endpoint is not paginated, it returns every script of the team. Only team admins and owners can use the resource, a token without that access is expected to receive HTTP 403. The content of a script is returned only for a token with the `read:sensitive` or the `root` ability that also satisfies the team authorization policy of Coolify, in practice the caller has to be an admin or owner of the team; a token ability on its own does not make the content visible. `Update` changes only the fields that are filled in, an emptied field keeps the value the script has, the API has no way to clear a field and rejects a blank value with HTTP 422. The API stores the content of a script without its leading and trailing whitespace. `Delete` removes the script permanently.

### Cloud Token

#### Managing cloud provider tokens

| Operation  | Description                                                      |
| ---------- | ---------------------------------------------------------------- |
| `List`     | List the cloud provider tokens of the team                       |
| `Get`      | Get a cloud provider token by UUID                               |
| `Create`   | Create a cloud provider token for a cloud provider               |
| `Update`   | Update the name of a cloud provider token by UUID                |
| `Delete`   | Delete a cloud provider token by UUID, the deletion is permanent |
| `Validate` | Validate a cloud provider token against the provider API         |

> **Note:** only team admins and owners can use the resource, a token without that access is expected to receive HTTP 403. The Coolify API accepts the cloud providers `hetzner`, `digitalocean`, `vultr` and `hostinger`. The token value is a secret: it is validated against the provider before it is stored, and the API does not return it afterwards. `Update` changes only the name, the token value itself cannot be changed. A token that is used by a server cannot be deleted.

### Database

The Database resource exposes the standalone databases of a Coolify team through 17 operations. Service databases — the databases nested inside a service — are a different resource and are not part of this one.

#### Reading databases

| Operation  | Description                                |
| ---------- | ------------------------------------------ |
| `List`     | List every standalone database of the team |
| `Get`      | Get a single database by UUID              |
| `Get Logs` | Get the container logs of a database       |

> **Note:** `List` returns every database of the team in one array; the endpoint is not paginated. Passwords, connection URLs and init scripts are returned only for a token with the `read:sensitive` or the `root` ability, and only when the team authorization policy allows it. `Get Logs` needs the same ability and is answered with HTTP 400 while the database has no running container.

#### Creating databases

| Operation             | Description                                       |
| --------------------- | ------------------------------------------------- |
| `Create (PostgreSQL)` | Create a PostgreSQL database                      |
| `Create (MySQL)`      | Create a MySQL database                           |
| `Create (MariaDB)`    | Create a MariaDB database                         |
| `Create (MongoDB)`    | Create a MongoDB database                         |
| `Create (Redis)`      | Create a Redis database                           |
| `Create (Clickhouse)` | Create a Clickhouse database                      |
| `Create (DragonFly)`  | Create a DragonFly database                       |
| `Create (KeyDB)`      | Create a KeyDB database                           |
| `Create (SQLite)`     | Create a SQLite database, requires Coolify v4.4.0 |

> **Note:** every creation operation needs the project UUID and the server UUID, and at least one of the environment name and the environment UUID. The destination UUID is required when the server has more than one destination. The API generates the credentials a request leaves out, but the creation endpoint returns the UUID of the new database; the generated passwords are returned by `Get`, and only for a token with the `read:sensitive` or the `root` ability. `Instant Deploy` needs a token with the `deploy` ability. `Create (SQLite)` requires Coolify v4.4.0 or later and publishes no public access fields, so its operation does not offer them. The MongoDB creation schema does not publish the root password or the initial database, so set them with `Update` after the database exists.

> **Note:** the six configuration fields (`postgres_conf`, `mysql_conf`, `mariadb_conf`, `mongo_conf`, `redis_conf` and `keydb_conf`) are entered as plain text. The node Base64-encodes the exact UTF-8 content of the field before it sends the request, because the API expects it that way, so the configuration keeps its line breaks and whitespace.

> **Note:** a database is made public by switching `Public` on and supplying a `Public Port` between 1024 and 65535. The node rejects a public database without a valid port before the request is sent, because Coolify silently keeps the database private when the port is missing.

#### Lifecycle

| Operation | Description                                                              |
| --------- | ------------------------------------------------------------------------ |
| `Update`  | Update the settings of a database, only the settings that are set change |
| `Start`   | Start a database                                                         |
| `Stop`    | Stop a database                                                          |
| `Restart` | Restart a database                                                       |
| `Delete`  | Delete a database                                                        |

> **Note:** `Start`, `Stop` and `Restart` queue the operation on the server: the API accepts the request and returns a message, it does not wait for the database to reach the new state. Starting a running database and stopping a stopped database are answered with HTTP 400, a concurrent start, restart or import with HTTP 409, and a missing prerequisite with HTTP 422. The three operations are never retried automatically.

> **Note:** `Update` sends only the settings the user changed. A boolean is a three-state control (Unchanged, Enabled, Disabled) and a number is sent only when a value is entered, so an untouched setting keeps its current value. Enabling `Public` requires a public port in the same request, the same rule as creation. The operation renders one settings collection per engine, because the request does not carry the type of the database; a field that belongs to another engine is answered with HTTP 422. An empty description field keeps the current description, the node has no way to clear it. Three fields of the published update schema (`redact_all_env_values_in_logs`, `include_coolify_default_variables` and `is_log_drain_enabled`) are rejected by the API with HTTP 422 and are not offered.

> **Note:** `Delete` queues the deletion and removes the database from the API immediately. The four switches mirror the query flags of the endpoint and all default to `true`; they decide whether the configurations, the volumes, the connected networks and the Docker cleanup are removed. Deleting the volumes destroys the stored data, and the deletion cannot be undone.

### Deployment

The Deployment resource exposes the deployments of a Coolify team through five operations. A deployment is created by the `Deploy` operation, or by any Coolify action that queues one — a start, a restart, a rollback or a webhook — and every deployment gets a UUID that the `Get`, `Cancel` and `List` operations address.

#### Reading and controlling deployments

| Operation                      | Description                                                                                    |
| ------------------------------ | ---------------------------------------------------------------------------------------------- |
| `List`                         | List the deployments that are currently queued or in progress                                  |
| `Get`                          | Get a deployment by UUID                                                                       |
| `List Application Deployments` | List the deployments of an application, newest first, with the total number of its deployments |
| `Deploy`                       | Deploy an application, a service or a database by UUID, or every resource that carries a tag   |
| `Cancel`                       | Cancel a deployment by UUID                                                                    |

> **Note:** `List` returns only the deployments that are queued or in progress; a finished, failed or cancelled deployment is read by UUID with `Get` instead. `List Application Deployments` returns every deployment of an application and pages through the `Skip` and `Take` options. The deployment log of a deployment is returned only for a token with the `read:sensitive` or the `root` ability. `Deploy` and `Cancel` need a token with the `deploy` ability.

> **Note:** `Deploy` accepts either a single or a comma separated list of resource UUIDs — an application, a service, a standalone database or a database of a service — or a single or a comma separated list of tag names, never both. The entries of a list are trimmed, and a list that carries no entry, such as `,,`, is rejected locally. It queues the deployment and returns its UUID, it does not wait for the deployment to finish. A pull request ID deploys a preview deployment instead of the main branch and cannot be combined with a tag; a Docker tag belongs to a Docker Image preview and requires a pull request ID. Every one of those rules is checked before the request is sent. `Cancel` acts only on a deployment that is queued or in progress; a deployment that is finished, failed or already cancelled is answered with HTTP 400. Deploying and cancelling are never retried automatically.

> **Note:** the `Resource UUID` locator lists the applications, the services, the standalone databases and the databases of each service of the team. Because the databases of a service are read one service at a time, n8n only queries the locator after a search term is entered and caches the result of each query, so the list stays responsive on a large team. A service whose databases cannot be read only omits its own entries and writes a warning to the n8n log; the rest of the list is still returned, and that service's database UUID can be entered with `By UUID`. `By UUID` accepts any resource UUID directly, and the `Tag` locator offers the tags of the team.

### Destination

The Destination resource exposes the Docker network destinations of a Coolify team through six operations. A destination is the network a server hosts its resources on: every server has at least one, and the applications, services and databases of the team are attached to one. `List` and `List by Server` read the destinations the API already knows; a destination is created with `Create` or outside the node with the Coolify interface.

#### Managing destinations

| Operation        | Description                                                           |
| ---------------- | --------------------------------------------------------------------- |
| `List`           | List every destination of the team, the standalone destinations first |
| `List by Server` | List the destinations attached to one server                          |
| `Get`            | Get a destination by UUID                                             |
| `Create`         | Create a destination on a server from a Docker network name           |
| `Update`         | Rename a destination by UUID                                          |
| `Delete`         | Delete an unused destination by UUID, the deletion is permanent       |

> **Note:** `List` and `List by Server` return a plain array; the endpoints are not paginated, so the operations offer no `Return All` or `Limit` option. `Create`, `Get`, `List`, `List by Server` and `Update` return a destination object that carries its name, Docker network, type (`standalone` or `swarm`) and the UUID of its server. `Delete` returns a confirmation message (`{"message":"Deleted."}`) instead of the destination.

> **Note:** `Create` needs a server and a Docker network name. Coolify derives the type of the destination from the server, a standalone destination on a standalone server and a swarm destination on a swarm server, so the node exposes no type selector. The network name has to be unique on the server, a network that already exists is answered with HTTP 409. A name that is left empty is generated by Coolify from the server and the network.

> **Note:** `Update` changes the name only; the network of a destination cannot be changed through the API, and the endpoint rejects every other field with HTTP 422. The name is required, so the operation always sends one.

> **Note:** `Delete` is permanent. Deleting a standalone destination also disconnects and removes its Docker network from the server. A destination that still has applications, databases or services attached cannot be deleted and is answered with HTTP 409; detach them first. The node surfaces that error instead of reporting a deletion that did not happen.

> **Note:** the `Destination UUID` locator of `Get`, `Update` and `Delete` lists every destination of the team through `GET /destinations`, so it needs no server to be selected first. The `Server UUID` locator of `Create` and `List by Server` lists the servers of the team.

### DigitalOcean

The DigitalOcean resource exposes the DigitalOcean cloud provider of a Coolify team through five operations. A cloud provider token (see Cloud Token) identifies the DigitalOcean account: the read operations list what that account can provision, and `Create Server` creates a Droplet and links it as a Coolify server.

#### Creating servers and reading provider options

| Operation       | Description                                                   |
| --------------- | ------------------------------------------------------------- |
| `Create Server` | Create a DigitalOcean Droplet and link it as a Coolify server |
| `Get Images`    | Get available DigitalOcean images for a cloud provider token  |
| `Get Regions`   | Get available DigitalOcean regions for a cloud provider token |
| `Get Sizes`     | Get available DigitalOcean sizes for a cloud provider token   |
| `Get SSH Keys`  | Get SSH keys available to a DigitalOcean cloud provider token |

> **Note:** `Create Server` selects a private key registered with Coolify. A cloud-init script or additional SSH keys require a token with deploy permission. The `Get Images`, `Get Regions`, `Get Sizes` and `Get SSH Keys` operations need only the cloud provider token of the team.

### Hetzner

The Hetzner resource creates Hetzner servers and lists provider options using a Hetzner cloud provider token.

| Operation          | Description                                                   |
| ------------------ | ------------------------------------------------------------- |
| `Create Server`    | Create a Hetzner server and register it in Coolify            |
| `Get Firewalls`    | Get existing Hetzner firewalls for the current project        |
| `Get Images`       | Get available Hetzner system images                           |
| `Get Locations`    | Get available Hetzner datacenter locations                    |
| `Get Networks`     | Get existing Hetzner private networks for the current project |
| `Get Server Types` | Get Hetzner server types that are available to order          |
| `Get SSH Keys`      | Get SSH keys stored in the Hetzner account                    |

> **Note:** `Create Server` selects a private key registered with Coolify. A cloud-init script or additional SSH keys require deploy permission. IPv4 and IPv6 are enabled by default; backup creation is optional. Instant validation follows Coolify's token-dependent default unless explicitly enabled or disabled. The read operations require a cloud provider token UUID or the deprecated token ID; `Get Server Types` can also filter by location.

### DNS Record

The DNS Record resource manages the DNS records Coolify creates at Cloudflare for the saved domains of applications and services, through nine operations. `Get Application DNS` and `Get Service DNS` report the DNS status of a resource, the create, replace and release operations manage the individual records, and `List DNS Zones` lists the zones the Cloudflare tokens of the team can access.

#### Managing DNS records and zones

| Operation                        | Description                                                                                                   |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `Create Application DNS Record`  | Create a DNS record that points a saved domain of the application to its server                               |
| `Create Service DNS Record`      | Create a DNS record that points a saved domain of the service to its server                                   |
| `Get Application DNS`            | Get the DNS status of an application, with the addresses of its server and the managed records of its domains |
| `Get Service DNS`                | Get the DNS status of a service, with the addresses of its server and the managed records of its domains      |
| `List DNS Zones`                 | List the DNS zones that the Cloudflare tokens of the team can access                                          |
| `Release Application DNS Record` | Release the managed DNS record of a hostname that the application no longer uses                              |
| `Release Service DNS Record`     | Release the managed DNS record of a hostname that the service no longer uses                                  |
| `Replace Application DNS Record` | Point a conflicting record to the server of the application                                                   |
| `Replace Service DNS Record`     | Point a conflicting record to the server of the service                                                       |

> **Note:** a create operation adopts an existing record with the same address. When another record uses the hostname, the request is answered with HTTP 409; with Continue On Fail enabled, the conflict is returned in the output of the failed item, ready to be wired into `Replace Application DNS Record` or `Replace Service DNS Record`. A replace operation points the conflicting record only when it still has the value from that conflict, a record that changed since is answered with HTTP 400. `Release Application DNS Record` and `Release Service DNS Record` delete the record at Cloudflare only when it is switched on, Coolify created the record, the record did not change, and no other resource uses the hostname.
>
> **Note:** `List DNS Zones` requires admin or owner access to the team; a token without it is answered with HTTP 403.

### Gitea App

The Gitea App resource lists the Gitea apps available to the current team, including system-wide sources.

Requires Coolify v4.7.0 or later.

| Operation | Description                                                      |
| --------- | ---------------------------------------------------------------- |
| `List`    | List all Gitea apps for the current team and system-wide sources |

### GitHub App

The GitHub App resource requires Coolify v4.7.13 or later. Create requires a webhook secret on that release, even though the published OpenAPI marks it optional. Coolify v4.7.13 only stores `is_system_wide` on self-hosted instances; cloud instances ignore that setting.

| Operation                               | Description                                                 |
| --------------------------------------- | ----------------------------------------------------------- |
| `Create`                                | Create a GitHub App source for the current team             |
| `Delete`                                | Delete a GitHub App source that is not used by applications |
| `List`                                  | List GitHub App sources available to the current team       |
| `Load Branches For a GitHub Repository` | Load branches from a repository available to a GitHub App   |
| `Load Repositories For a GitHub App`    | Load repositories available to a GitHub App installation    |
| `Update`                                | Update selected fields of a GitHub App source               |

Operation parameters, filters, and available fields vary by endpoint. Refer to the operation descriptions in the n8n editor and the [Coolify API documentation](https://coolify.io/docs/api/overview) for endpoint-specific requirements.

### GitLab App

The GitLab App resource exposes the four operations documented by Coolify. Its endpoint identifiers are numeric GitLab App IDs. `is_system_wide` is stored only by self-hosted instances; Coolify Cloud ignores the setting.

| Operation | Description                                                 |
| --------- | ----------------------------------------------------------- |
| `Create`  | Create a GitLab App source for the current team             |
| `Delete`  | Delete a GitLab App source that is not used by applications |
| `List`    | List GitLab App sources available to the current team       |
| `Update`  | Update selected fields of a GitLab App source               |

Create requires `name` and `html_url`. API URL, SSH settings, group filter, OAuth credentials, webhook token, redirect URI, and system-wide visibility are optional. See the operation fields in the n8n editor and the [Coolify GitLab App API documentation](https://coolify.io/docs/api/endpoints/gitlab-apps/create-gitlab-app) for details.

This list describes the resources currently implemented in the integration. Additional resources and operations can be introduced in future releases.

## ⏱️ Rate limits and retries

All Coolify API calls go through one shared transport (`nodes/Coolify/shared/apiRequest.ts`) that applies the retry policy of `nodes/Coolify/shared/rateLimit.ts`. The policy follows the [Coolify rate-limit documentation](https://coolify.io/docs/api/rate-limits).

- **The limit is never hardcoded.** The documented default is 200 requests per minute, but a self-hosted instance can change it with the `API_RATE_LIMIT` environment variable, so the server's response headers are the only source of truth.
- **Only requests that are safe to repeat are retried.** Reads (`GET`, `HEAD`, `OPTIONS`) are retried on `408`, `429`, transient `5xx` responses and transport failures. Writes are never retried automatically: a `429` alone is no proof that a write can be repeated, because Coolify also answers `429` when a deployment queue or an upstream provider is busy. A write is only retried when the operation explicitly declares that a repeat is harmless.
- **The wait comes from the server.** `Retry-After` (seconds) is honoured exactly, `X-RateLimit-Reset` (unix timestamp) is the fallback, and an exponential backoff with random jitter is used when the response carries neither. A server-mandated wait longer than the internal maximum wait of 60 seconds fails the request instead of retrying early.
- **At most three retries** per request, and never in parallel.
- Permanent failures (`400`, `401`, `403`, `404`, `409`, `422`) are surfaced immediately, with the Coolify message, the status code and the response body preserved.

The retry limits and timeouts are internal constants. There are no node-level options for them.

## 🔐 Credentials

The Coolify node authenticates against the Coolify REST API with an API token, sent as a `Bearer` token in the `Authorization` header.

### Prerequisites

Before configuring the credential, you need:

- A Coolify instance — either [Coolify Cloud](https://coolify.io/pricing) or your own self-hosted installation (see the Compatibility section for the supported Coolify version).
- An API token created in Coolify under **Keys & Tokens → API Tokens**, scoped to the team you want to work with. The token carries the permissions selected at creation time (`read`, `write`, `root`), so create the least privileged token that covers your workflow. The token needs the **`read`** permission — a deploy-only token cannot be tested, because the credential test reads the team bound to the token.
- On self-hosted instances, API access must be enabled by an administrator, and the caller must match the IP allowlist when one is configured.

### Configure the credential

Create a Coolify API credential in n8n and supply the values required by the credential configuration.

| Setting      | Value                                                                                                                                                                                                                                                                  |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Base URL     | Base URL of the Coolify API, including the `/api/v1` path. Use `https://app.coolify.io/api/v1` for Coolify Cloud, or the URL of your own instance (for example `https://coolify.example.com/api/v1`). A trailing slash is tolerated; the `/api/v1` suffix is required. |
| Access Token | The API token created in Coolify. It is sent as `Authorization: Bearer <token>`.                                                                                                                                                                                       |

The credential test calls `GET /team` against the configured base URL — the endpoint that returns the team bound to the token — so it verifies the token against the same instance your workflows will use. The test is read-only, and it reports whether a failure was caused by the token (401), by permissions, API access or the IP allowlist (403), or by a base URL that does not point at the API (404).

### Permissions and access

The configured token covers the read and write permissions used by the current implementation. Individual operations may still require a specific ability, team access, or an additional API permission.

Deployment, rollback, preview deployment and database lifecycle operations need a token with the `deploy` ability: that covers application deployments, database start, stop, restart and delete, and a database creation or update that is asked to start or restart the database or to change its public access. The log operations, including `Get Logs` of a database, need the `read:sensitive` or the `root` ability.

Keep your token private. Never commit credentials to the repository or include tokens in issue reports, screenshots, or logs.

## 🧩 Compatibility

This package is designed for n8n's community node ecosystem and uses the n8n node API.

- **Integration type:** n8n community node.
- **Implementation language:** TypeScript.
- **API:** Coolify API v1.
- **Coolify version:** Depends on the target Coolify instance's API version. The credential test uses `GET /team`, the canonical endpoint for "the team bound to the token" in the [Coolify OpenAPI specification](https://github.com/coollabsio/coolify/blob/main/openapi.yaml); the credential documents this endpoint as available from Coolify 4.3.0. The request contracts of the operations were aligned against the Coolify OpenAPI specification of a recent Coolify 4.x release, and some operations send fields that only recent releases publish, so on an older instance those fields may be rejected. Whether a given endpoint or field is accepted therefore depends on the version of Coolify you run; consult the Coolify API documentation for your instance and do not assume every field is supported by every stable release. The database creation contract and the database update exclusions were verified against the Coolify v4.5.1 OpenAPI specification and controller; `Create (SQLite)`, which is absent from v4.3.0, requires Coolify v4.4.0 or later. The Deployment contract was verified against the Coolify v4.4.6 OpenAPI specification and `DeployController`; the `cancel_previous` query parameter that later releases add to `Deploy` is deliberately not exposed, so the operation stays within the v4.4.6 contract. The Destination contract was verified against the Coolify v4.4.6 OpenAPI specification and `DestinationsController`: the OpenAPI publishes an optional `type` on the creation endpoint that the controller forbids when it disagrees with the server, so the node omits it and lets the API infer the type, and the OpenAPI does not mark the `name` of the update endpoint as required although the controller requires it, so the node requires it. The exact minimum Coolify version supported by every other operation is not verified in this repository and needs review.
- **Authentication:** Coolify API token (Bearer), with the `read` permission.
- **Package distribution:** npm — end users install the published package with the n8n community nodes interface, and npm remains the registry the package is published to.
- **Development package manager:** pnpm — the repository is developed, built, and published with pnpm, pinned through the `packageManager` field in `package.json` and `pnpm-lock.yaml`.

The package declares its n8n node metadata and entry points in `package.json`. Compatibility depends on the n8n version, the available `n8n-workflow` APIs, and the package's dependencies.

The `0.1.x` releases are pre-1.0 releases. Operation coverage and compatibility may evolve as the integration develops.

## 🚀 Usage

After installing the node and configuring the API credential, you can incorporate Coolify API operations into your n8n workflows.

### Basic workflow setup

1. Create a workflow in n8n.
2. Add the Coolify node.
3. Select your Coolify API credential.
4. Choose the resource you want to work with, such as **Application**.
5. Select the required operation.
6. Configure its parameters, identifiers, and other required fields.
7. Connect the node to the other nodes in your workflow.
8. Execute the workflow and inspect the returned data.

### Troubleshooting

If an operation fails:

- Verify that the Coolify credential is configured with the right base URL and a valid token.
- Confirm that the token has the permission the operation needs (`read`, `write`, `deploy`, `read:sensitive`, or `root`).
- Check that the supplied application, database and other resource UUIDs exist and are accessible to the team bound to the token.
- On self-hosted instances, verify that API access is enabled and that the caller matches the IP allowlist.
- Verify required fields and supported parameter values.
- Review the error returned by n8n and consult the relevant Coolify API documentation.

For general workflow guidance, see the [n8n Try it out documentation](https://docs.n8n.io/try-it-out/).

## 🛠️ Development

### Requirements

- **[Node.js](https://nodejs.org/)** (v22 or higher) and **pnpm**
  - Linux/Mac/WSL: Install via [nvm](https://github.com/nvm-sh/nvm)
  - Windows: Follow [Microsoft's NodeJS guide](https://learn.microsoft.com/en-us/windows/dev-environment/javascript/nodejs-on-windows)
- **[git](https://git-scm.com/downloads)**
- **[Corepack](https://nodejs.org/api/corepack.html)** (optional) — pnpm 12.4.2 is pinned in `package.json` via the `packageManager` field

```bash
corepack enable   # optional, if you do not have pnpm installed globally
pnpm install
```

> [!NOTE]
> The `@n8n/node-cli` is included as a dev dependency and is installed automatically when you run `pnpm install`. The CLI includes n8n for local development, so you do not need to install n8n globally.

### Available scripts

| Script                   | Description                                                                                                                             |
| ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm run dev`           | Start n8n with your node and watch for changes (runs `n8n-node dev`)                                                                    |
| `pnpm run build`         | Compile TypeScript to JavaScript for production (runs `n8n-node build`)                                                                 |
| `pnpm run build:watch`   | Build in watch mode (auto-rebuild on changes)                                                                                           |
| `pnpm run typecheck`     | Type-check the project without emitting files (runs `tsc --noEmit`)                                                                     |
| `pnpm run lint`          | Check your code for errors and style issues (runs `n8n-node lint`)                                                                      |
| `pnpm run lint:fix`      | Automatically fix linting issues when possible (runs `n8n-node lint --fix`)                                                             |
| `pnpm run release:local` | Create a release locally: bump the version, update the changelog, commit, tag (`vX.Y.Z`), and push — this triggers the publish workflow |
| `pnpm run release`       | The publish entry point used by the GitHub Actions publish workflow: lints, builds, and publishes to npm with provenance                |

> **Note:** `pnpm run release` is what CI runs. Locally, use `pnpm run release:local` to create the tag, because `@n8n/node-cli` pins release-it's branch check to `main` while this repository develops on `master`. The repository configuration in `.release-it.json` handles the `master` branch, the `vX.Y.Z` tag format, and the changelog generation.

### Release process

Releases are published by GitHub Actions, never from a local machine, so that every published version carries an npm provenance attestation (required by n8n for verified community nodes).

1. Make sure `master` is up to date and the working tree is clean.
2. Run `pnpm run release:local`. It lints, builds, prompts for a version bump, updates `CHANGELOG.md`, commits, creates a `vX.Y.Z` tag, and pushes it.
3. The push of the tag triggers `.github/workflows/publish.yml`, which checks out the tag, verifies that the tag matches `package.json`, checks that the version is not already on npm, and publishes it to npm with provenance.

> **Note:** the release creates a GitHub release as well, which needs a `GITHUB_TOKEN` with `repo` scope in your environment (for example `export GITHUB_TOKEN=$(gh auth token)`).
> Without it, release-it falls back to opening the GitHub release page in the browser.

### Required repository configuration

- An [npm Trusted Publisher](https://docs.npmjs.com/trusted-publishers) configured on npmjs.com for the `publish.yml` workflow: organization or user `sinehypernova-0718`, repository `n8n-nodes-coolify`, workflow filename `publish.yml`, with **npm publish** enabled in the allowed actions. No `NPM_TOKEN` repository secret is used — the npm CLI authenticates through GitHub's OIDC exchange.
- The default branch must be `master`; CI and the publish workflow are configured for it.
- On self-hosted Coolify instances, an administrator must enable API access for the token's team.

## 🔗 Resources

- [Coolify API documentation](https://coolify.io/docs/api/overview) — API endpoints, request parameters, and responses.
- [Coolify API authorization](https://coolify.io/docs/api/authorization) — how the API authenticates a request.
- [Coolify API tokens](https://coolify.io/docs/core/security/credentials/api-tokens) — creating and scoping API tokens.
- [Coolify rate limits](https://coolify.io/docs/api/rate-limits) — the documented request budget and the response headers it is sent with.
- [Coolify API — Authenticated Team (`GET /team`)](https://coolify.io/docs/api/endpoints/teams/get-token-team) — the endpoint the credential test uses.
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes) — community node discovery and installation.
- [n8n community nodes installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) — installation instructions.
- [n8n documentation](https://docs.n8n.io/) — workflow creation and node configuration.
- [GitHub repository](https://github.com/sinehypernova-0718/n8n-nodes-coolify) — source code, issues, and contributions.

## 📝 Version history

### v0.4.0

Adds the GitHub Apps resource and a list operation for Gitea Apps. Updates the node description and prepares npm publishing through GitHub Actions with OIDC trusted publishing.

### v0.3.1

Corrects the node metadata so that the published codex file declares the node version the node actually exposes.

The `nodeVersion` of the codex file is now `2.0`, matching the `typeVersion` of the node, which has been 2 since v0.1.4. The metadata had still claimed `1.0`, a mismatch the n8n community node verification flagged. The codex format version, every workflow and every request remains unchanged.

### v0.3.0

Adds the DigitalOcean and DNS Record resources, taking the node to nine resources.

Adds the DigitalOcean resource, introducing five operations for creating DigitalOcean servers and reading the provider options of a cloud provider token:

- **Create Server** — Create a DigitalOcean Droplet and link it as a Coolify server.
- **Get Images** — Get available DigitalOcean images for a cloud provider token.
- **Get Regions** — Get available DigitalOcean regions for a cloud provider token.
- **Get Sizes** — Get available DigitalOcean sizes for a cloud provider token.
- **Get SSH Keys** — Get SSH keys available to a DigitalOcean cloud provider token.

Adds the DNS Record resource, introducing nine operations for managing the Cloudflare DNS records of applications and services and listing the DNS zones a team can access:

- **Create Application DNS Record** — Create a DNS record that points a saved domain of the application to its server.
- **Create Service DNS Record** — Create a DNS record that points a saved domain of the service to its server.
- **Get Application DNS** — Get the DNS status of an application, with the addresses of its server and the managed records of its domains.
- **Get Service DNS** — Get the DNS status of a service, with the addresses of its server and the managed records of its domains.
- **List DNS Zones** — List the DNS zones that the Cloudflare tokens of the team can access.
- **Release Application DNS Record** — Release the managed DNS record of a hostname that the application no longer uses.
- **Release Service DNS Record** — Release the managed DNS record of a hostname that the service no longer uses.
- **Replace Application DNS Record** — Point a conflicting record to the server of the application.
- **Replace Service DNS Record** — Point a conflicting record to the server of the service.

The release also bounds the service database discovery of the Deployment resource, sends `instant_validate` explicitly when a DigitalOcean server is created, groups the DNS optional fields, enforces hostname limits on the DNS operations, fixes the release workflow and restores the `pnpm run typecheck` script.

### v0.2.0

Adds the Deployment and Destination resources, taking the node to seven resources.

Adds the Deployment resource, introducing five operations for reading and controlling the deployments of a team:

- **List** — List the deployments that are currently queued or in progress.
- **Get** — Get a deployment by UUID.
- **List Application Deployments** — List the deployments of an application, newest first.
- **Deploy** — Deploy an application, a service or a database by UUID, or every resource that carries a tag.
- **Cancel** — Cancel a queued or in-progress deployment by UUID.

Adds the Destination resource, introducing six operations for managing the Docker network destinations of a team:

- **List** — List every destination of the team, the standalone destinations first.
- **List by Server** — List the destinations attached to one server.
- **Get** — Get a destination by UUID.
- **Create** — Create a destination on a server from a Docker network name.
- **Update** — Rename a destination by UUID.
- **Delete** — Delete an unused destination by UUID; the deletion is permanent.

Both resources are selectable through resource locators. The release also adds a `pnpm run typecheck` script.

### v0.1.4

Adds resource locators for selecting Coolify entities in the node editor and automatically paginates Audit Event results, returning each event as an individual item. The release also improves parameter handling for n8n v2 and groups the audit event list filters.

### v0.1.3

Adds the Database resource, introducing 17 operations for managing standalone Coolify databases:

- **List** — Retrieve the standalone databases of the team.
- **Get** — Retrieve a single database by UUID.
- **Get Logs** — Retrieve the container logs of a database.
- **Create (PostgreSQL/MySQL/MariaDB/MongoDB/Redis/Clickhouse/DragonFly/KeyDB/SQLite)** — Create a database on a server of the project.
- **Update** — Update the settings of a database by UUID.
- **Start**, **Stop**, **Restart** — Queue a lifecycle operation on a database.
- **Delete** — Delete a database and its volumes, configurations, networks and Docker images.

The release also repairs the Coolify node metadata alias list and updates the engineering playbook to reflect the repository's test-free policy.

### v0.1.2

Adds the Cloud Token resource, introducing six operations for managing Coolify cloud provider tokens:

- **List** — Retrieve cloud tokens.
- **Get** — Retrieve a specific cloud token.
- **Create** — Register a new cloud token.
- **Update** — Update an existing cloud token.
- **Delete** — Remove a cloud token.
- **Validate** — Check whether a cloud token can authenticate with its configured cloud provider.

### v0.1.1

Initial pre-1.0 release of the Coolify integration for n8n.

Introduces Application, Audit Event, and Cloud Init Script resources.
Adds Coolify API token authentication for API requests.
Includes application creation, lifecycle, environment variables, storages, backups, destinations, tags, preview deployments, and logs operations.
Includes audit event listing with pagination.
Includes the cloud init script operations.
Includes rate-limit aware transport and operation-specific request handling where implemented.
This release establishes the initial integration structure, with further Coolify resources and operations available for future development.

## 📄 License

This project is licensed under the [MIT License](LICENSE.md).

---

_This is an independent community project and is not an official Coolify or n8n product._

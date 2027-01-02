# Databases

The Database resource manages standalone databases owned by a Coolify team. Databases nested inside a service are not part of this resource.

## Supported operations

| Operation                                                                                                                                                         | Purpose                                                         |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| List; Get; Get Logs                                                                                                                                               | Read standalone databases, one database, or its container logs. |
| Create (PostgreSQL); Create (MySQL); Create (MariaDB); Create (MongoDB); Create (Redis); Create (Clickhouse); Create (DragonFly); Create (KeyDB); Create (SQLite) | Create the selected database engine.                            |
| Update                                                                                                                                                            | Update the provided database settings.                          |
| Start; Stop; Restart                                                                                                                                              | Queue a lifecycle action.                                       |
| Delete                                                                                                                                                            | Queue deletion and apply the selected cleanup flags.            |

## Creation requirements and defaults

Each create operation needs project UUID and server UUID, and at least one of environment name or environment UUID. Destination UUID is needed when the server has multiple destinations. Coolify generates credentials omitted from the request; the create response returns the database UUID. Generated credentials can be read later only with `read:sensitive` or `root` access and when team policy permits it.

`Instant Deploy` requires `deploy`. Creating a public database requires **Public** enabled and a **Public Port** from 1024 through 65535; the node validates this because Coolify otherwise silently leaves the database private. SQLite creation does not expose public access fields. MongoDB creation does not publish a root password or initial database field; set these after creation with Update.

The six configuration fields `postgres_conf`, `mysql_conf`, `mariadb_conf`, `mongo_conf`, `redis_conf`, and `keydb_conf` accept plain text. The node Base64-encodes the exact UTF-8 content before sending it.

## Update, lifecycle, and deletion

Update sends only settings the user changed. Boolean settings provide an unchanged/enabled/disabled choice; numbers are sent only when entered. An empty description cannot clear the existing value. Enabling public access requires a valid port in the same request. Engine-specific fields may be rejected with HTTP 422 when used against a different engine. The fields `redact_all_env_values_in_logs`, `include_coolify_default_variables`, and `is_log_drain_enabled` are excluded because the API rejects them on the verified contract.

Start, Stop, and Restart queue actions and do not wait for the resulting state. They are not automatically retried. Starting an already running database or stopping an already stopped one can return HTTP 400; conflicts can return 409, and unmet prerequisites 422. Get Logs requires a running container and `read:sensitive` or `root`.

Delete queues deletion and removes the database from the API immediately. Its cleanup switches default to true and control configurations, volumes, connected networks, and Docker cleanup. Removing volumes destroys stored data. Delete requires deploy access.

## API endpoints

Routes include `GET /databases`, `GET`/`PATCH`/`DELETE /databases/{uuid}`, `GET /databases/{uuid}/logs`, engine-specific `POST /databases/{engine}`, and lifecycle routes under `/databases/{uuid}`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

The database creation contract and update exclusions were verified against Coolify v4.5.1 API documentation and controller behavior. SQLite creation requires Coolify 4.4.0 or later. The exact minimum version for the other database operations is not established here.

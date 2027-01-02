# Applications

The Application resource manages Coolify applications, their configuration, and related environment variables, storages, tags, destinations, and previews. Identifiers are application UUIDs unless an operation uses a preview pull request ID, environment UUID, storage UUID, or tag UUID.

## Supported operations

| Operation                                                                                                                                                    | Purpose                                                                                                                            |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| List; Get                                                                                                                                                    | List team applications (optionally filter by tag) or retrieve one by UUID.                                                         |
| Create (Public); Create (Private - GH App); Create (Private - Deploy Key); Create (Dockerfile Without Git); Create (Docker Image Without Git)                | Create an application from the selected source. Creation fields are specific to each source.                                       |
| Update; Delete; Clone; Migrate; Move                                                                                                                         | Change application settings, remove an application, copy it, migrate it to another destination, or move it to another environment. |
| Start; Stop; Restart; Rollback                                                                                                                               | Queue an application lifecycle or rollback action.                                                                                 |
| Get Application Logs; List Rollback Images                                                                                                                   | Read logs or available rollback images.                                                                                            |
| List Envs; Create Env; Update Env; Update Envs (Bulk); Delete Env                                                                                            | Manage application environment variables.                                                                                          |
| List Storages; Create Storage; Update Storage; Delete Storage                                                                                                | Manage application storage mounts.                                                                                                 |
| Set Storage Backup Schedule; Run Storage Backup; Delete Storage Backup Schedule                                                                              | Configure, queue, or remove storage backups.                                                                                       |
| List Destinations; Add Destination; Remove Destination                                                                                                       | Inspect or change attached destinations.                                                                                           |
| List Tags; Create Tag; Delete Tag                                                                                                                            | Manage application tags.                                                                                                           |
| Create Preview Deployment; List Preview Deployments; Get Preview Deployment; Update Preview Domains; Get Preview Application Logs; Delete Preview Deployment | Manage pull request previews and their domains/logs.                                                                               |

## Parameters and behavior

- Creation operations require project and server selection, plus an environment name or UUID. Destination selection is required when the server has more than one destination. Optional creation fields are grouped by source and only sent when set; API defaults are left to Coolify.
- `Update` sends only provided settings. Its boolean and enum settings preserve an explicit unchanged state, so omitted settings keep their current values.
- Environment variable updates send the flags `is_preview`, `is_literal`, `is_multiline`, and `is_shown_once` with the API defaults when those flags are not present. Include the intended values to avoid resetting them.
- `Update Preview Domains` replaces the preview's domains. Domains omitted from the request are removed; removing all domains requires the explicit empty-domains switch.
- `Migrate` stops the application and transfers volume data only when both servers are managed by Coolify. Deploy the application again after migration. `Move` changes the environment without affecting running containers.
- `Delete` removes application configuration and volumes according to its explicit cleanup switches. Volume removal destroys stored data.
- Create operations can queue deployment. That requires the `deploy` ability and an available destination. `Rollback` also requires `deploy`.
- Application and preview log operations require `read:sensitive` or `root` access.
- Deleting a storage backup schedule also deletes its existing local and S3 backup archives. `Run Storage Backup` queues an immediate backup.

## API endpoints

The request builders use the Coolify API v1 application route family, including `applications`, `applications/{uuid}`, and nested routes for `/envs`, `/storages`, `/tags`, `/destinations`, `/previews`, `/logs`, and `/rollback-images`. The exact method and path are selected by the operation. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

Application endpoint and field availability depends on the Coolify release. The exact minimum Coolify version for every application operation has not been verified. Check the installed instance's API contract if a field is rejected.

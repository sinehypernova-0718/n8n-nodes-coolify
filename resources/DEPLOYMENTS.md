# Deployments

The Deployment resource reads and controls queued or completed deployments for applications, services, standalone databases, and service databases.

## Supported operations

| Operation                    | Purpose                                                                                  |
| ---------------------------- | ---------------------------------------------------------------------------------------- |
| List                         | List deployments currently queued or in progress.                                        |
| Get                          | Retrieve a deployment by UUID.                                                           |
| List Application Deployments | List an application's deployments, newest first, using Skip and Take pagination options. |
| Deploy                       | Queue a deployment for resource UUIDs or tag names.                                      |
| Cancel                       | Cancel a queued or in-progress deployment.                                               |

## Deploy parameters

Deploy accepts either one or comma-separated resource UUIDs, or one or comma-separated tag names; the two modes cannot be combined. List entries are trimmed, and empty lists are rejected locally. Resource UUID selection can search applications, services, standalone databases, and service databases; a service whose databases cannot be read is omitted from those locator results and a warning is logged. **By UUID** accepts a UUID directly. The **Tag** locator can select team tags.

A pull request ID selects a preview deployment instead of the main branch and cannot be combined with a tag. A Docker tag applies to a Docker Image preview and requires a pull request ID. The operation checks these combinations before sending the request.

Deploy queues work and returns a deployment UUID; it does not wait for completion. List returns only queued or in-progress deployments, so use Get for finished, failed, or cancelled deployments. Deployment logs require `read:sensitive` or `root`. Deploy and Cancel require `deploy` access, and neither write is automatically retried.

## API endpoints

Routes include `GET /deployments`, `GET /deployments/{uuid}`, `POST /deploy`, `POST /deployments/{uuid}/cancel`, and `GET /deployments/applications/{applicationUuid}`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

The Deployment request contract was verified against the Coolify v4.4.6 OpenAPI specification and DeployController. The later `cancel_previous` Deploy query parameter is not exposed.

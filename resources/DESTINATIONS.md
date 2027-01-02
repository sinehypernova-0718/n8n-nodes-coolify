# Destinations

The Destination resource manages Docker network destinations attached to Coolify servers. Every server has at least one destination, and applications, services, and databases attach to a destination.

## Supported operations

| Operation      | Purpose                                                      |
| -------------- | ------------------------------------------------------------ |
| List           | List team destinations, standalone destinations first.       |
| List by Server | List destinations attached to a server.                      |
| Get            | Retrieve a destination by UUID.                              |
| Create         | Create a destination on a server from a Docker network name. |
| Update         | Rename a destination.                                        |
| Delete         | Delete a destination.                                        |

## Parameters and behavior

Create requires a server UUID and Docker network name. Coolify derives standalone or swarm type from the server; the node does not expose a type selector. Network names must be unique on a server. If name is blank, Coolify generates it from the server and network. Update requires a name and changes only that name; the network cannot be changed through this endpoint.

List and List by Server return plain arrays and are not paginated. Create, Get, List, List by Server, and Update return destination objects. Delete returns a confirmation message instead of a destination object. The UUID locator lists the team's destinations without requiring a selected server; the server locator is used for Create and List by Server.

Delete is permanent. Deleting a standalone destination also disconnects and removes its Docker network. A destination still used by an application, database, or service cannot be deleted and returns HTTP 409; detach resources first.

## API endpoints

Routes include `GET /destinations`, `GET`/`PATCH`/`DELETE /destinations/{uuid}`, and `GET`/`POST /servers/{serverUuid}/destinations`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

The Destination contract was verified against the Coolify v4.4.6 OpenAPI specification and DestinationsController. Although OpenAPI publishes an optional create `type`, the node omits it so Coolify infers the type from the server. The node requires an update name because the controller requires it even though the published OpenAPI does not mark it required.

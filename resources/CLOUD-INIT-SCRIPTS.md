# Cloud Init Scripts

The Cloud Init Script resource manages reusable cloud-init scripts belonging to the credential's team.

## Supported operations

| Operation | Purpose                                                    |
| --------- | ---------------------------------------------------------- |
| List      | List all team scripts. The endpoint is not paginated.      |
| Get       | Retrieve a script by UUID.                                 |
| Create    | Create a script using a name and content.                  |
| Update    | Update the supplied name and/or content for a script UUID. |
| Delete    | Permanently delete a script by UUID.                       |

## Parameters and behavior

The script name and content are validated against the operation's field constraints. Update changes only non-empty supplied values; blank values cannot clear existing fields and are rejected by the API. Coolify trims leading and trailing whitespace from stored script content.

Only team admins and owners can use this resource. Script content is returned only when the token has `read:sensitive` or `root` and the team authorization policy permits it; token ability alone does not grant team access.

## API endpoints

The operations use `GET`/`POST /cloud-init-scripts` and `GET`/`PATCH`/`DELETE /cloud-init-scripts/{uuid}`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

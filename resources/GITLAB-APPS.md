# GitLab Apps

The GitLab App resource manages GitLab App sources connected to a Coolify team. Endpoint identifiers are numeric GitLab App IDs.

## Supported operations

| Operation | Purpose                                                |
| --------- | ------------------------------------------------------ |
| Create    | Create a GitLab App source for the current team.       |
| Delete    | Delete a GitLab App source not used by applications.   |
| List      | List GitLab App sources available to the current team. |
| Update    | Update selected fields of a GitLab App source.         |

## Parameters and behavior

Create requires `name` and `html_url`. API URL, SSH settings, group filter, OAuth credentials, webhook token, redirect URI, and system-wide visibility are optional. Update changes only selected fields. Coolify Cloud ignores `is_system_wide`; self-hosted instances store it.

## API endpoints

The operations use the `/gitlab-apps` collection and `/gitlab-apps/{id}` item routes. See the [Coolify GitLab App create API documentation](https://coolify.io/docs/api/endpoints/gitlab-apps/create-gitlab-app) and the [general API reference](https://coolify.io/docs/api/overview).

## Compatibility

The implementation was verified against Coolify v4.7.13.

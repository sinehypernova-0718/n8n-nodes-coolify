# GitHub Apps

The GitHub App resource manages GitHub App sources connected to a Coolify team and loads repositories and branches available through an installation.

## Supported operations

| Operation                             | Purpose                                                             |
| ------------------------------------- | ------------------------------------------------------------------- |
| Create                                | Create a GitHub App source for the current team.                    |
| Delete                                | Delete a GitHub App source not used by applications.                |
| List                                  | List GitHub App sources available to the current team.              |
| Load Branches For a GitHub Repository | Load repository branches available through the selected GitHub App. |
| Load Repositories For a GitHub App    | Load repositories available to the installation.                    |
| Update                                | Update selected fields on a GitHub App source.                      |

## Parameters and behavior

Create requires a webhook secret on the verified minimum release even though the published OpenAPI marks it optional. Update sends selected fields only. Delete is available for sources not used by applications. `is_system_wide` is stored on self-hosted instances; Coolify Cloud ignores that setting.

Use the editor's operation fields for the exact create/update field set and identifier requirements.

## API endpoints

The operation builders use the `github-apps` route family, including create/list at `/github-apps`, item routes at `/github-apps/{id}`, and repository/branch loading routes. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

GitHub App operations require Coolify v4.7.13 or later.

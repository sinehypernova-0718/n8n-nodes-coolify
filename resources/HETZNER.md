# Hetzner

The Hetzner resource uses a Coolify Hetzner cloud provider token to list provider options and create a server that Coolify registers.

## Supported operations

| Operation                                                                              | Purpose                                                                                      |
| -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Create Server                                                                          | Create a Hetzner server and register it in Coolify.                                          |
| Get Firewalls; Get Images; Get Locations; Get Networks; Get Server Types; Get SSH Keys | Read provider options for the selected token and, where supported, project/location context. |

## Requirements and behavior

Read operations accept a cloud provider token UUID or the deprecated token ID. Get Server Types can filter by location. Create Server selects a private key registered with Coolify. A cloud-init script or additional SSH keys require deploy permission. IPv4 and IPv6 default to enabled; backups are optional. Instant validation follows Coolify's token-dependent default unless explicitly enabled or disabled.

## API endpoints

The operation builders use `POST /servers/hetzner`, `GET /hetzner/firewalls`, `/hetzner/images`, `/hetzner/locations`, `/hetzner/networks`, `/hetzner/server-types`, and `/hetzner/ssh-keys`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

The exact minimum Coolify version for these operations has not been verified. Available provider options depend on the linked Hetzner account and project.

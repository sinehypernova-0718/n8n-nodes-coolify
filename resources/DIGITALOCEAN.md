# DigitalOcean

The DigitalOcean resource uses a Coolify cloud provider token to inspect provider options and create a DigitalOcean Droplet linked as a Coolify server.

## Supported operations

| Operation                                        | Purpose                                                |
| ------------------------------------------------ | ------------------------------------------------------ |
| Create Server                                    | Create a Droplet and register it as a Coolify server.  |
| Get Images; Get Regions; Get Sizes; Get SSH Keys | Read options available to the selected provider token. |

## Requirements and behavior

The read operations require a cloud provider token belonging to the team. Create Server uses a private key registered with Coolify. A cloud-init script or additional SSH keys require deploy permission. Server creation sends `instant_validate` explicitly as selected by the user.

## API endpoints

The request builders use `POST /servers/digitalocean` and provider option routes `GET /digitalocean/images`, `/digitalocean/regions`, `/digitalocean/sizes`, and `/digitalocean/ssh-keys`. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

## Compatibility

The exact minimum Coolify version for these operations has not been verified. Provider token validity and available images, regions, sizes, and SSH keys depend on the linked DigitalOcean account.

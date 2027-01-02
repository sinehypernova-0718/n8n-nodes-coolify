# Audit Events

The Audit Event resource lists audit events for the team associated with the credential.

## Supported operation

| Operation | Parameters and behavior                                                                                                                                                      |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| List      | Optional search, action, and source filters; choose **Return All** or set **Limit**. Results are paginated by the node and each event is returned as an individual n8n item. |

## Pagination and access

The node follows Coolify's paginator with up to 100 events per page. **Return All** has a 100,000-event safety limit. Pages and pagination metadata are validated; malformed or inconsistent pagination fails the operation instead of returning a partial result. A limited request fetches only the pages needed for its limit.

Only team admins and owners can view audit events. Actor email, token, metadata, changes, IP address, and user agent are returned only when the token has `read:sensitive` or `root` and team authorization permits them.

## API endpoint

The operation uses `GET /audit-events` with pagination and filter query parameters. See the [Coolify API documentation](https://coolify.io/docs/api/overview).

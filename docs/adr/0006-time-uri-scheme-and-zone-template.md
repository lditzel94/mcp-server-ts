# 6. A `time://` URI scheme and a `{+zone}` template

- Status: accepted
- Date: 2026-12-03

## Context

Milestone 2 exposes time zone data as resources. A resource needs a URI, and the spec allows custom schemes that follow RFC 3986. There are about 420 zones, too many to publish one by one in `resources/list`. IANA names contain slashes (`America/Argentina/Buenos_Aires`).

I checked how the SDK's `UriTemplate` (2.4.0) matches them:

- `time://zones/{zone}` does not match a raw slash, and returns `%2F` still encoded.
- `time://zones/{+zone}` (RFC 6570 reserved expansion) matches raw slashes.

## Decision

- Use a custom `time://` scheme: `time://zones` for the list and `time://zones/{+zone}` for one zone.
- Register the single-zone resource as a template with `list: undefined`, so `resources/list` stays short. Clients discover the template in `resources/templates/list` and fill `{zone}` with completion.
- The handler also runs `decodeURIComponent`, so a client that sends `%2F` gets the same answer.
- No `subscriptions/listen` support: the data does not change while the process runs. Notifications come back in milestone 5.

## Consequences

- URIs stay readable: `time://zones/America/Argentina/Buenos_Aires`.
- A zone URI that does not exist answers `-32602` with `data.uri`, as the spec asks for resources.

## Alternatives considered

- **`https://` URIs**: suggest something fetchable that does not exist.
- **`{zone}` with encoded slashes only**: works, but every client has to encode, and the URIs are hard to read.
- **One concrete resource per zone**: about 420 entries in `resources/list` for data a template describes in one line.

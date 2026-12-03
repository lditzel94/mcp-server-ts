# 7. One rule for valid time zones: whatever Intl accepts

- Status: accepted
- Date: 2026-12-03

## Context

The tool, the zone template and the prompt all need to decide whether a time zone is valid. Two sources looked equivalent and are not:

- `Intl.supportedValuesOf('timeZone')` lists ICU's canonical names only. For Buenos Aires that is `America/Buenos_Aires`, and the list leaves out `UTC`.
- `new Intl.DateTimeFormat(..., { timeZone })` also accepts aliases such as `America/Argentina/Buenos_Aires`, and `UTC`.

The first version of the template validated against the list, and `time://zones/America/Argentina/Buenos_Aires` answered "not found" while `convert_epoch` accepted the same zone.

## Decision

`src/time-zones.ts` holds both functions:

- `isValidTimeZone()` is the only validity rule, used by the tool, the template and the prompt. It asks `Intl` to build a formatter and treats a `RangeError` as invalid.
- `listTimeZones()` is only for display and completion: `UTC` plus the canonical list.

## Consequences

- The tool and the resources agree on which zones exist.
- The `time://zones` list is not the full set of accepted names; its description says aliases are accepted too.
- Completion suggests canonical names only (`buenos` → `America/Buenos_Aires`).

## Alternatives considered

- **Validate against the list**: rejects aliases that the tool's own error message recommends, which would send the model into a retry loop.
- **Ship an alias table**: more complete completion, but another dataset to keep in sync with ICU.

# 8. Completion returns every match and lets the SDK cap it

- Status: accepted
- Date: 2026-12-03

## Context

The spec caps a `completion/complete` answer at 100 values, with optional `total` and `hasMore`. `america` matches 144 zones.

My first version cut the list with `.slice(0, 100)`. The SDK then answered `total: 100, hasMore: false`: it computes both from the list my callback returns, so it could not know there were more.

## Decision

The completion callback returns every match. The SDK keeps the first 100 and reports `total` and `hasMore` from the full list.

## Consequences

- With `hasMore: true` a host can tell the user to keep typing instead of implying the list is complete.
- The test checks `total` and `hasMore`, not only the number of values: both versions return 100 values.

## Alternatives considered

- **Cap in the callback**: loses `total` and `hasMore`, so users may think a zone does not exist.

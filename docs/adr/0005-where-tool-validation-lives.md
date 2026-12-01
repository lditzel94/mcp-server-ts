# 5. Static limits in the schema, runtime checks in the handler

- Status: accepted
- Date: 2026-12-01

## Context

`convert_epoch` can fail in two ways: an `epochMs` outside the range a JavaScript `Date` can represent (±8.64e15 ms), or a time zone that `Intl` does not know. In MCP, the reader of those errors is the model, which uses them to decide its next call.

In SDK 2.4.0, both schema validation failures and exceptions thrown by a handler come back as a result with `isError: true`. Only an unknown tool is a JSON-RPC protocol error (`-32602`).

## Decision

- Limits that are known without running anything (ranges, formats, fixed values) go in the Zod schema. They are published in `tools/list`, so the model sees them before calling.
- Checks that need runtime knowledge stay in the handler and return `isError: true` with a message that says what was wrong and how to retry. The time zone is checked there: an enum of every IANA zone would add hundreds of values to the schema the model reads.

## Consequences

- Fewer failed calls, because the model knows the static limits up front.
- Business errors are explicit return values with messages I control, not exception text.
- The same rule will apply in milestone 5: "does this topic exist?" only the broker knows.

## Alternatives considered

- **Everything in the handler**: the model only learns the rules by failing.
- **Everything in the schema**: impossible for runtime facts, and expensive for large value sets.

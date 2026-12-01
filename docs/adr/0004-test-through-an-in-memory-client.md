# 4. Test tools through a real client over an in-memory transport

- Status: accepted
- Date: 2026-12-01

## Context

A tool could be tested by calling its handler function directly. That skips everything the SDK does around the handler: publishing the schema in `tools/list`, validating arguments, turning exceptions into `isError`, answering unknown tools with `-32602`, and negotiating the protocol version.

## Decision

Tests use vitest and connect a real `Client` (`@modelcontextprotocol/client`) to the production entry `serveStdio(createServer, { transport })` through `InMemoryTransport.createLinkedPair()`. The client pins protocol version `2026-07-28`.

## Consequences

- Tests exercise the same JSON-RPC messages as stdio, without spawning a process.
- They cover protocol behaviour: schema listing, validation errors, unknown tools.
- A failure can come from the SDK as well as from my code, so error messages need a closer read.

## Alternatives considered

- **Calling handlers directly**: simpler, but only covers the happy path and my own error branches.
- **Spawning `node dist/index.js` and writing to stdin**: closest to production, but slower and needs a build first. Kept for the contract tests in milestone 6.

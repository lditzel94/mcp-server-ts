# 1. Use the MCP TypeScript SDK v2 and serveStdio

- Status: accepted
- Date: 2026-12-01

## Context

The current MCP spec is 2026-07-28. It drops the `initialize` handshake: every request carries its protocol version in `params._meta`, and servers must answer `server/discover`. Revisions up to 2025-11-25 are now called legacy, and many clients still speak them.

The official TypeScript SDK ships two lines: v1 (`@modelcontextprotocol/sdk`, legacy spec, security fixes only) and v2 (`@modelcontextprotocol/server` and `@modelcontextprotocol/client`, released 2026-07-27, implements 2026-07-28).

## Decision

Use `@modelcontextprotocol/server` v2 for the server and `@modelcontextprotocol/client` v2 in tests.

Start the server with `serveStdio(createServer)` instead of `server.connect(new StdioServerTransport())`. `serveStdio` reads the opening message, picks the era (modern or legacy `initialize`), and pins one server instance from the factory for the connection. A bare `server.connect()` answered `server/discover` with `-32601 Method not found` when I tried it.

## Consequences

- The server speaks both eras with one factory and no extra code.
- `createServer` is a factory, so tests build a fresh server per case.
- v2 is recent: fewer examples online, and APIs may still move.

## Alternatives considered

- **SDK v1**: the most documented, but legacy-only and in maintenance mode.
- **Hand-written JSON-RPC**: good for learning the wire format, but it would spend the lab on plumbing instead of on MCP concepts.

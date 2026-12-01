# mcp-server-ts

[![ci](https://github.com/lditzel94/mcp-server-ts/actions/workflows/ci.yml/badge.svg)](https://github.com/lditzel94/mcp-server-ts/actions/workflows/ci.yml)

A lab where I learn the Model Context Protocol by building an MCP server in TypeScript with the official SDK, one milestone at a time.

## What this lab teaches

- How MCP works on the wire: the initialize handshake, capabilities and JSON-RPC messages.
- The three server primitives: tools, resources and prompts.
- Transports: stdio for local clients, Streamable HTTP with sessions for remote ones.
- Securing a remote server with bearer tokens and OAuth.
- Designing a set of tools that work together, applied to exploring Kafka topics.
- Testing the protocol contract and consuming the server from a TypeScript client.

## Architecture

// milestone 1: one process, one tool, stdio.

```mermaid
flowchart LR
  host["MCP host<br/>(Inspector, Claude Desktop, IDE)"] -- "JSON-RPC over stdin/stdout" --> entry["serveStdio<br/>src/index.ts"]
  entry -- "one instance per connection" --> server["createServer()<br/>src/server.ts"]
  server --> tool["convert_epoch<br/>src/tools/convert-epoch.ts"]
  entry -. "logs" .-> stderr[(stderr)]
  style entry fill:#0a0a0b,stroke:#f4b740,color:#f4b740
```

- `serveStdio` answers both the 2026-07-28 protocol (per-request version, `server/discover`) and legacy clients that open with `initialize`.
- `convert_epoch` turns a Unix timestamp in milliseconds into UTC and local time. Bad input comes back as `isError: true` with a message written for the model.
- stdout only carries MCP messages; logs go to stderr.

## Run it

Requires Node 24.22.1+ and pnpm through Corepack (`corepack enable`, or prefix commands with `corepack`).

```sh
pnpm install
pnpm test       # vitest, an in-memory MCP client against the real server
pnpm inspect    # build and open MCP Inspector against dist/index.js
```

To use it from an MCP host, point the host at `node /path/to/mcp-server-ts/dist/index.js` after `pnpm build`.

## Milestones

See [ROADMAP.md](ROADMAP.md).

## Decisions

Architecture decision records live in [docs/adr/](docs/adr/).

## License

[MIT](LICENSE)

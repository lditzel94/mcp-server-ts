# mcp-server-ts

[![ci](https://github.com/lditzel94/mcp-server-ts/actions/workflows/ci.yml/badge.svg)](https://github.com/lditzel94/mcp-server-ts/actions/workflows/ci.yml)

A lab where I learn the Model Context Protocol by building an MCP server in TypeScript with the official SDK, one milestone at a time.

## What this lab teaches

- How MCP works on the wire: JSON-RPC messages, the per-request protocol version, `server/discover` and capabilities.
- The three server primitives: tools, resources and prompts.
- Transports: stdio for local clients, Streamable HTTP with sessions for remote ones.
- Securing a remote server with bearer tokens and OAuth.
- Designing a set of tools that work together, applied to exploring Kafka topics.
- Testing the protocol contract and consuming the server from a TypeScript client.

## Architecture

// milestone 2: one process over stdio, with a tool, two resources and a prompt.

```mermaid
flowchart LR
  host["MCP host<br/>(Inspector, Claude Desktop, IDE)"] -- "JSON-RPC over stdin/stdout" --> entry["serveStdio<br/>src/index.ts"]
  entry -- "one instance per connection" --> server["createServer()<br/>src/server.ts"]
  server --> tool["tool: convert_epoch"]
  server --> res["resources: time://zones<br/>time://zones/{+zone}"]
  server --> prompt["prompt: explain_timestamp"]
  tool & res & prompt --> tz["src/time-zones.ts<br/>one validity rule"]
  entry -. "logs" .-> stderr[(stderr)]
  style entry fill:#0a0a0b,stroke:#f4b740,color:#f4b740
```

- `serveStdio` answers both the 2026-07-28 protocol (per-request version, `server/discover`) and legacy clients that open with `initialize`.
- **Tool** `convert_epoch` turns a Unix timestamp in milliseconds into UTC and local time. Bad input comes back as `isError: true` with a message written for the model.
- **Resources** `time://zones` lists the canonical IANA zones; the template `time://zones/{+zone}` returns one zone's current offset and local time, with completion on `zone`.
- **Prompt** `explain_timestamp` builds a message asking the model to use `convert_epoch`, with the zone embedded as a resource.
- Tools report errors to the model (`isError`); resources and prompts report them to the host (JSON-RPC `-32602`).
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

# mcp-server-ts

A lab where I learn the Model Context Protocol by building an MCP server in TypeScript with the official SDK, one milestone at a time.

## What this lab teaches

- How MCP works on the wire: the initialize handshake, capabilities and JSON-RPC messages.
- The three server primitives: tools, resources and prompts.
- Transports: stdio for local clients, Streamable HTTP with sessions for remote ones.
- Securing a remote server with bearer tokens and OAuth.
- Designing a set of tools that work together, applied to exploring Kafka topics.
- Testing the protocol contract and consuming the server from a TypeScript client.

## Architecture

// nothing is built yet. This section grows as milestones close.

## Run it

Not runnable yet: milestone 1 adds the first server. The stack will be Node 24 LTS, pnpm, `@modelcontextprotocol/sdk`, `zod` and `vitest`.

## Milestones

See [ROADMAP.md](ROADMAP.md).

## Decisions

Architecture decision records live in [docs/adr/](docs/adr/).

## License

[MIT](LICENSE)

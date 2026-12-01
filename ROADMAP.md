# Roadmap

// one concept per milestone. status: ⬜ not started · 🟡 in progress · ✅ done

1. 🟡 **Protocol fundamentals**
   - Goal: stdio server with a single tool (zod input schema), exercised with MCP Inspector.
     Covers JSON-RPC framing, the per-request protocol version and `server/discover`
     (spec 2026-07-28, with `initialize` as the legacy fallback) and capabilities.

2. ⬜ **Resources and prompts**
   - Goal: expose read-only resources (static and templated URIs) and parameterized prompts;
     understand when to use each one instead of a tool.

3. ⬜ **Streamable HTTP transport and sessions**
   - Goal: serve the same server over HTTP: session IDs, SSE streaming for responses,
     stateful vs stateless mode.

4. ⬜ **Authentication for a remote server**
   - Goal: bearer token validation first, then the OAuth flow defined by the MCP
     authorization spec.

5. ⬜ **Domain: Kafka topic explorer**
   - Goal: several tools that work together to explore Kafka topics (list topics, describe
     partitions and configs, peek messages, inspect consumer group lag): shared state,
     chained calls and errors a model can recover from. Whether it runs against a local
     broker or an in-memory fake gets decided (and recorded in an ADR) when the milestone starts.

6. ⬜ **Contract tests + TypeScript client**
   - Goal: contract tests over the protocol surface, and a small TS client that connects,
     lists and calls tools.

# Roadmap

// one concept per milestone. status: ⬜ not started · 🟡 in progress · ✅ done

1. ✅ **Protocol fundamentals**
   - Goal: stdio server with a single tool (zod input schema), exercised with MCP Inspector.
     Covers JSON-RPC framing, the per-request protocol version and `server/discover`
     (spec 2026-07-28, with `initialize` as the legacy fallback) and capabilities.
   - Built: `convert_epoch` tool, served with `serveStdio` for both protocol eras,
     tested through an in-memory MCP client. Decisions in ADRs 0001–0005.
   - What I learned:
     - Even though MCP isn't traditional HTTP, the server still models business errors:
       they go back as `isError` results with clear information, so the LLM can decide what to do next.
     - Validation has to give the LLM clear information. Static limits go in the Zod schema,
       where the model sees them in `tools/list` before calling; runtime checks stay in the handler.
     - Calling the handler directly only tests the happy path. Everything that depends on the
       server answering through the protocol (schema listing, validation, unknown tools) needs a real client.

2. ✅ **Resources and prompts**
   - Goal: expose read-only resources (static and templated URIs) and parameterized prompts;
     understand when to use each one instead of a tool.
   - Built: `time://zones` resource, `time://zones/{+zone}` template with completion, and the
     `explain_timestamp` prompt with the zone embedded as a resource. Decisions in ADRs 0006–0008.
   - What I learned:
     - Resources and prompts aren't something the LLM receives and can correct itself on, so a
       missing resource or a bad prompt argument is a protocol error, not an `isError` result.
     - If validation used the canonical zone list, an alias like `America/Argentina/Buenos_Aires`
       would fail, and the "converts an epoch" test would catch it.
     - Cutting a list before handing it to the SDK loses information: the user would see fewer
       results than really exist, and a test that only counts values can't tell the difference.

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

# 2. Zod v4 for tool schemas

- Status: accepted
- Date: 2026-12-01

## Context

Each tool declares an `inputSchema` in JSON Schema. The SDK v2 accepts any Standard Schema library (Zod v4, Valibot, ArkType), converts it to JSON Schema for `tools/list`, and validates `arguments` before the handler runs.

## Decision

Define tool schemas with Zod v4 (`import * as z from 'zod'`). It is the library the SDK examples use and the SDK already depends on it.

## Consequences

- One definition gives the JSON Schema the model reads, runtime validation, and typed handler arguments.
- `.describe()` text ends up in `tools/list`, so descriptions are written for the model.
- Constraints such as `.int().min().max()` show up as `minimum`/`maximum` in the published schema.

## Alternatives considered

- **Valibot / ArkType**: smaller or faster, but less common in MCP examples.
- **Hand-written JSON Schema**: no runtime validation or inferred types without extra tooling.

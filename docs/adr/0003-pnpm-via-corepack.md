# 3. pnpm through Corepack

- Status: accepted
- Date: 2026-12-01

## Context

The lab needs a package manager that works the same locally and in CI.

## Decision

Use pnpm, pinned in `package.json` as `"packageManager": "pnpm@12.25.1"`. Locally it runs through Corepack (`corepack pnpm ...`, or `pnpm` after `corepack enable`). CI uses `pnpm/action-setup`, which reads the same field.

pnpm blocks dependency build scripts by default. `esbuild` (pulled in by `tsx` and `vitest`) is allowed explicitly in `pnpm-workspace.yaml` under `allowBuilds`.

## Consequences

- The same pnpm version runs everywhere.
- `corepack enable` writes to the Node install folder and needs admin rights on Windows. Without it, commands are prefixed with `corepack`.
- Every new dependency with an install script needs an explicit approval.

## Alternatives considered

- **npm**: no setup, but slower installs and no build-script allowlist.

Title: Study — Services (`src/services/`)

Purpose
- Learn how external services (MCP, OAuth, analytics, LSP) are wired and used.

Goals
- Catalog service adapters, client factories, error/retry semantics, and auth patterns.

Files to read
- `src/services/mcp/`, `src/services/api/`, `src/services/*` (OAuth, analytics), `mcp-server/`.

Deliverables
- Service map, integration notes for adding a new service, test stubs guidance.

Next steps
- Review MCP client and server code to understand remote tool exposure.

Expanded design & code anchors
- Service mapping:
	- `src/services/mcp/` — MCP clients and adapters; exposes remote tool invocation and artifact transfer helpers.
	- `src/services/api/` — core HTTP clients for external APIs (with retry and rate-limit logic).
	- `src/services/oauth/` and `src/services/analytics/` — auth/session management and telemetry hooks.
- Implementation notes:
	- Factory pattern: each service should expose a `createXClient(config)` function that returns a client instance with standardized error handling and metrics.
	- Retry semantics: use idempotent-safe retries and circuit-breakers for non-idempotent endpoints.
	- Testing: provide fake/stub clients for unit tests that record calls and can simulate failures.
- Actionable anchors:
	- `src/services/mcp/mcpClient.ts` — inspect how tools are proxied to remote workers.
	- `src/services/api/httpClient.ts` — shared HTTP helpers.


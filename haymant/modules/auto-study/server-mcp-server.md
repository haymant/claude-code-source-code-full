Title: Study — Server & MCP Server Patterns (`mcp-server/`, `src/services/mcp/`)

Purpose
- Document server endpoints, dev/test server patterns, and how the MCP server bridges agent requests to remote runtimes.

Goals
- List canonical server routes, explain `mcp-server` responsibilities, and show development/test run patterns.

Files to read
- `mcp-server/README.md` and `mcp-server/src/` — the lightweight MCP server shim.
- `src/services/mcp/` — MCP client adapters used by `AgentTool` and other runtime components.
- `src/server/` and `src/api/` — server endpoints and routing conventions.

Quick summary
- The `mcp-server` provides an adaptor layer for connecting agents to remote runtimes and testing. It exposes endpoints for session creation, artifact upload, and job execution. Server-side handlers in `src/server/` implement application routes (plans, artifacts, sessions) and should validate PlanBundle schema before persisting.

Deliverables
- Checklist for implementing `POST /plans/{planId}/execute`: validation, idempotency (checksum), auth, scheduler enqueue.
- Local dev: run `mcp-server` in dev mode and use the provided stubbed MCP client for integration tests.

Next steps
- Add a minimal integration test that posts a PlanBundle to the server and verifies validation errors and a success path.

Expanded design & code anchors
- Server responsibilities:
	- Plan persistence endpoints, artifact registration, session/WorkSecret issuance, and callbacks for remote finalization.
	- Provide dev/test stubs (`mcp-server`) that mimic remote agent behavior for CI tests.
- Key files:
	- `mcp-server/src/server.ts` — dev stub server implementation and routes.
	- `src/services/mcp/*` — client adapters used by `AgentTool` and coordinator.
	- `src/server/plans.ts` (or equivalent) — plan persistence and execute route handlers.
- Implementation notes:
	- Enforce schema validation at the HTTP layer using the `haymant/schemas/plan-bundle.schema.json`.
	- Return `202 Accepted` for execute requests with a `Location` or `statusUrl` to poll execution state.
	- For testing, `mcp-server` should allow injecting failures (token expiry, slow fetch) to test retry logic in coordinator.
- Tests:
	- Integration: post malformed PlanBundle -> expect 400 with validation errors.
	- Integration: post valid PlanBundle -> expect 201 and stored PlanBundle; POST /execute -> 202 and scheduler enqueues job.


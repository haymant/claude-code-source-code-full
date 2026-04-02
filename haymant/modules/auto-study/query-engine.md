Title: Study — QueryEngine (`src/QueryEngine.ts`)

Purpose
- Understand the core LLM loop: streaming, tool calls, retries, token accounting.

Goals
- Produce a 1–2 paragraph summary of `QueryEngine` responsibilities.
- List the exact files/functions to read and why.
- Produce a minimal checklist to get a working local `scripts/test-query.ts`.

Files to read
- `src/QueryEngine.ts`, `src/query.ts`, `src/replLauncher.tsx`, `src/services/api/`.

Deliverables
- Summary doc, call graph (Mermaid), test scaffold for `scripts/test-query.ts`.

Next steps
- Read `src/QueryEngine.ts`, map tool loop, stub external deps, create test script.

Expanded design & code anchors
- Responsibilities:
	- Manage the LLM turn loop, handle streaming tokens, detect tool-call intents, invoke tools, and merge tool outputs back into the assistant stream.
	- Handle retries, backoff, and failure modes for tool invocations and external API calls.
- Key files:
	- `src/QueryEngine.ts` — main loop, streaming handlers, `callTool()` bridge.
	- `src/query.ts` — higher-level orchestration of multi-turn prompts and context windows.
	- `src/services/api/*` — external API clients used by the engine (wrapped with retry logic).
- Implementation notes:
	- Tool calls should be atomic and idempotent; wrap with idempotency key and persist results when side effects occur.
	- Streaming: expose an API that forwards partial tool progress to the UI as `ProgressMessage` objects.
	- Token accounting: centralize token usage recording to drive cost-tracking hooks (`cost-tracker.ts`).
- Test scaffold:
	- `scripts/test-query.ts` should instantiate a `QueryEngine` with stubbed LLM and a fake `FileReadTool`, run a simple prompt that triggers a tool call, and assert outputs.


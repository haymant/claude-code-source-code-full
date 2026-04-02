# Task 04 — List and Inspect Tools

Brief
Show available tools and their capabilities; support local and remote registry queries.

SIT Test Case
`claude-code tools list` prints registered tools with version and schema; `claude-code tools inspect AgentTool` prints interface.

```mermaid
sequenceDiagram
UI/CLI->>ToolRegistry: 1. request tool list
ToolRegistry->>ArtifactStore: 2. optionally fetch remote manifest
ToolRegistry->>QueryEngine: 3. filter by context
UI/CLI->>UI/CLI: 4. render list
```

Call 1 — Request tool list
- Request specs: input: filter flags, output: tool metadata array.
- Module design: `UI/CLI` issues a ToolsListRequest to `ToolRegistry`.

Call 2 — Fetch remote manifest
- Request specs: input: tool id, output: manifest JSON.
- Module design: `ToolRegistry` consults `ArtifactStore` (remote) and caches in-memory.

Call 3 — Filter by context
- Request specs: input: metadata and user context, output: filtered set.
- Module design: `QueryEngine` may apply context scoring to prioritize tools for the UI.

Call 4 — Render list
- Request specs: input: filtered set, output: human table.
- Module design: `UI/CLI` prints human-friendly table and links skill/tool docs via `ArtifactStore` references.

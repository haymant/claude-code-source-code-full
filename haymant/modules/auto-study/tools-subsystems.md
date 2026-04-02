Title: Study — Tools Subsystems (`src/tools/`)

Purpose
- Catalog tool classifications, discovery, dynamic loading, and MCP-backed proxies.

Goals
- Explain `Tool` shape, `assembleToolPool()` flow, SkillTool vs AgentTool differences.

Files to read
- `src/Tool.ts`, `src/tools.ts`, `src/tools/AgentTool`, `src/tools/SkillTool`, `src/tools/*`.

Deliverables
- Component map, permission gating summary, example flow for a dynamic tool.

Next steps
- Extract the tool assembly path and identify extension points for new tools.

Concrete code anchors & examples
- Key files & functions:
	- `src/Tool.ts` — `Tool` type, `ToolUseContext`, `ToolResult`, `ToolPermissionContext` and helpers like `findToolByName`.
	- `src/tools.ts` — `getAllBaseTools()`, `getTools(permissionContext)`, `assembleToolPool(permissionContext, mcpTools)` (single source for pool assembly).
	- `src/tools/SkillTool/SkillTool.ts` — how skills are executed via a `Tool`.

 - Example: assembling a tool pool (usage):

```ts
import { assembleToolPool } from 'src/tools'
const pool = assembleToolPool(currentPermissionContext, appState.mcp.tools)
const fileRead = findToolByName(pool, 'FileReadTool')
await fileRead.call({ path: 'src/index.ts' }, toolUseContext, canUseToolFn, parentMessage)
```

 - Notes on extending:
	 - New built-in tools: add the tool import and include it in `getAllBaseTools()`.
	 - MCP tools: register servers in `appState.mcp` so `assembleToolPool` can merge them.
	 - Dynamic deferred tools: implement `ToolSearch` metadata so the system can surface the tool before loading.

Tests to add
- Unit test for `assembleToolPool` that supplies a permissionContext with deny rules and a fake MCP tool set, asserting deny rules filter out tools and dedup preserves built-ins.


Expanded design & code anchors
- Tool assembly details:
	- `getAllBaseTools()` returns built-in canonical tools.
	- `assembleToolPool()` merges plugins, MCP tools, and applies deny/allow policies.
	- Deferred tools are resolved at call-time via `ToolSearch` hooks.
- Key files:
	- `src/Tool.ts` — the `Tool` interface and helper utilities.
	- `src/tools.ts` — pool assembly and merging logic.
	- `src/tools/AgentTool/runAgent.ts` — where assembled pools are injected into agent contexts.
	- `src/services/mcp/*` — for MCP-provided tools.
- Practical notes:
	- Author tool metadata carefully: `maxResultSizeChars`, `safetyHints`, and `allowedTools` are essential for permission checks.
	- When adding dynamic tools, include a lightweight schema so the permission layer can reason about potential side effects before execution.


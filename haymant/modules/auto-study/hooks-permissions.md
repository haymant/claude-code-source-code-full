Title: Study — Hooks & Permissions (`src/hooks/`)

Purpose
- Document lifecycle hooks, permission enforcement, and tool-invocation interception used across the agent runtime.

Goals
- Map hook types (startup, pre-invoke, post-invoke, error), show where permission checks run, and list extension points for custom hooks.

Files to read
- `src/hooks/` — root for hook implementations.
- `src/hooks/toolPermission/` — permission gating and classifier hooks.
- `src/Tool.ts` and `src/tools/*` — where tools invoke hooks and permissions.

Quick summary
- The runtime uses hooks to extend lifecycle behavior at deterministic points: process startup, agent spawn, tool invocation (pre/post), and error handling. Permission enforcement is implemented as a pluggable hook under `src/hooks/toolPermission/` that evaluates `allowedTools` and richer policies (safety, org rules) before allowing tool execution.

Deliverables
- Component map showing hook points and the permission evaluation flow.
- Example pre-invoke hook that logs and short-circuits dangerous commands.
- Checklist for adding a new permission policy (tests, metrics, audit entry).

Next steps
- Extract concrete hook function signatures from `src/hooks/` and paste small code examples into this note.

Concrete code anchors & examples
- Key files & types:
	- `src/hooks/toolPermission/PermissionContext.ts` — `createPermissionContext(tool, input, toolUseContext, assistantMessage, toolUseID, setToolPermissionContext, queueOps?)` returns the runtime permission context used by the UI and permission hooks.
	- `src/hooks/toolPermission/handlers/coordinatorHandler.ts` — coordinator-specific permission handler for worker/spawn flows.
	- `src/hooks/toolPermission/permissionLogging.ts` — logging helpers used when decisions are made.

Example: invoking pre-invoke hook (pseudocode)

```ts
const ctx = createPermissionContext(tool, input, toolUseContext, assistantMsg, toolUseID, setCtx, queueOps)
const hookDecision = await ctx.runHooks(permissionMode, suggestions)
if (hookDecision?.behavior === 'deny') {
	return ctx.buildDeny('Denied by hook', { type: 'hook' })
}
// proceed with tool invocation
```

Tests to add
- Unit tests for `createPermissionContext` paths: `handleHookAllow`, `handleUserAllow`, `buildDeny`.
- Integration test where a classifier auto-approves a `BASH_TOOL` invocation and the `awaitClassifierAutoApproval` path is exercised.

Expanded design & code anchors
- Hook lifecycle points:
	- `onBootstrap()` — process startup hooks.
	- `onAgentSpawn(agentContext)` — agent initialization hooks (apply `prepareContextForPlanMode` here).
	- `beforeToolInvoke(toolName, args, ctx)` — pre-invoke, may `allow|deny|ask`.
	- `afterToolInvoke(result, ctx)` — post-invoke auditing and artifact registration.
	- `onError(err, ctx)` — centralized error handling and metrics.
- Key files:
	- `src/hooks/index.ts` — hook registry and loader.
	- `src/hooks/toolPermission/index.ts` — permission decision logic and `useCanUseTool` integration.
	- `src/Tool.ts` and callsites in `src/tools/*` — where `beforeToolInvoke` is triggered.
- Practical rules:
	- Permission checks should be deterministic and fast; only escalate to `ask` for borderline cases.
	- All `deny` decisions must produce an audit entry with classifier reason.
	- Use feature-flagged policies for experimental permission rules so they can be rolled back.
- Tests & validation:
	- Unit tests for `beforeToolInvoke` paths (allow/deny/ask) with representative tool metadata.
	- Integration test where a blocked tool produces an `ask` prompt and the UI correctly surfaces approval requests.


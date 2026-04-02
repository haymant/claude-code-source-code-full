**Agent Core — Design & Implementation Guide**

Purpose
- Centralize orchestration for spawning subagents, enforcing permission profiles, managing memory/artifacts, and coordinating plan execution.

Overview
- `AgentCore` composes the following components: Scheduler, AgentRuntime (`runAgent`), ToolRegistry (`tools.ts` + `Tool.ts`), MemoryManager (`memdir`), BridgeManager (`bridge`), Coordinator (coordinatorMode), SkillManager (`skills/` loaders), MCP clients, and ArtifactStore. It is the canonical place for: agent lifecycle, tool scoping, handoff recording, and PlanBundle execution.

Responsibilities
- Agent lifecycle: spawn, monitor, cancel, collect transcripts, and cleanup per `runAgent.ts` semantics.
- Tool pool assembly: merge builtin tools, plugin tools, and MCP-exposed remote tools with `allowedTools` scoping.
- Memory & artifacts: persist MemoryBundle/ArtifactMeta entries in memdir and an ArtifactStore; canonicalize and checksum PlanBundles for idempotency.
- Bridge & remote handoff: perform remote ingress/egress using bridge APIs (issue short-lived WorkSecret tokens, upload snapshots/artifacts, and instruct remote agent to accept handoff).
- Coordination: convert PlanBundle steps into ordered/parallel `AgentTool.runAgent` executions and manage retries/backoff.
- Policy enforcement: apply `prepareContextForPlanMode`, classifier gating, and approval hooks before risky phases.

Sequence Diagrams (high level)

1) Plan execution (orchestration)
- `POST /plans/{planId}/execute` → Coordinator validates auth and plan checksum.
- Coordinator schedules steps (resolves dependencies) with Scheduler.
- For each step: Scheduler -> AgentRuntime.spawn(context) -> per-agent ToolRegistry + MemoryManager snapshot rehydration.
- Subagent runs, writes artifacts (ArtifactStore), returns transcript + ArtifactMeta.
- Coordinator collects results, updates PlanBundle state and HandoffRecord, and emits events.

2) Remote handoff (when a subagent must run remotely)
- AgentRuntime requests BridgeManager to prepare remote handoff.
- BridgeManager issues WorkSecret, uploads required snapshots/artifacts, returns remote handoff token/URL.
- Remote service accepts the token and starts the remote subagent (optionally via MCP).
- Remote subagent reports results back via bridge callback or by uploading ArtifactMeta to ArtifactStore.

Mermaid visualization

```mermaid
graph LR
	UI["UI"]
	QE["QueryEngine"]

	subgraph "AgentCore"
		SC["Scheduler"]
		AR["AgentRuntime (runAgent)"]
		TR["ToolRegistry (tools.ts + Tool.ts)"]
		MM["MemoryManager (memdir)"]
		BM["BridgeManager (bridge)"]
		CO["Coordinator (coordinatorMode)"]
		SM["SkillManager (skills)"]
		MCP["MCP Clients"]
		AS["ArtifactStore"]
		subgraph "Subagent Pool (parallel)"
			SA1["Subagent #1"]
			SA2["Subagent #2"]
			SAN["Subagent #N"]
		end
	end

	UI --> QE
	QE --> SC
	QE --> AR

	SC --> AR
	AR -->|invoke| TR
	AR -->|read/write| MM
	AR -->|load/run skill| SM
	AR -->|orchestrate| CO
	AR -->|bridge/remote I/O| BM
	AR -->|call external| MCP
	AR -->|store artifacts| AS

	TR -->|defines tools| Tool.ts
	MM -->|persist| AS
	TR --> AS
	SM -->|load from| skills

	AR -.->|"spawn (async)"| SA1
	AR -.->|"spawn (async)"| SA2
	AR -.->|"spawn (async)"| SAN

	CO -->|parallel exec / schedule| SA1
	CO -->|parallel exec / schedule| SA2
	CO -->|parallel exec / schedule| SAN

	SA1 -->|result/feedback| AR
	SA2 -->|result/feedback| AR
	SAN -->|result/feedback| AR

	AR -.->|initiate remote handoff| BM
	BM -->|remote-handoff
    RemoteHandoffService
	MCP -->|remote-handoff-client 
    RemoteHandoffService
	RemoteHandoffService -->|handoff to remote agent/service| SA1

	MCP -->|push/pull artifacts| AS
	AR -->|archive| AS

	CO -->|coordinate across nodes| MCP
```

Implementation checklist (practical)
- Draft and commit `haymant/agent-core.md` (this file).
- Implement Coordinator endpoint `POST /plans/{planId}/execute` that:
	- validates auth and plan checksum,
	- resolves step dependency graph,
	- schedules steps with Scheduler and spawns subagents via `AgentTool.runAgent`.
- Add per-agent context init hooking into `src/tools/AgentTool/runAgent.ts` to merge `allowedTools` with MCP clients.
- Centralize ArtifactStore interface used by MemoryManager and BridgeManager (upload/download, signed URLs, ACLs).
- Add immutable HandoffRecord persistence and transactional PlanBundle state updates (idempotent via checksum).
- Add tests: unit tests for tool scoping and PlanBundle serialization; integration tests for plan execute dry-run with bridge/mcp stubs.

Anchors / Code Locations to reuse
- `src/tools/AgentTool/runAgent.ts` — per-agent initialization & MCP wiring.
- `src/Tool.ts`, `src/tools.ts` — tool definitions and pool assembly.
- `src/memdir/` — memory persistence, snapshots, and helpers.
- `src/bridge/bridgeMain.ts`, `src/bridge/bridgeMessaging.ts` — bridge session/handshake and ingress flows.
- `src/coordinator/` — existing scheduler hooks and orchestration patterns.
- `src/services/mcp/` — MCP client patterns and examples.

Security & policy notes
- Always apply `prepareContextForPlanMode` before running plan synthesis or execution steps that write files.
- Run classifier (`classifyHandoffIfNeeded`) on plan attachments; require manual approval for high-risk plans (package.json, infra files, secrets).
- Use short-lived WorkSecret tokens for bridge-based remote handoffs and log audit entries for each token issuance.

Next steps (recommended)
1. Implement `POST /plans/{planId}/execute` coordinator handler (server-side).
2. Add unit tests for PlanBundle checksum and per-agent tool scoping.
3. Add an integration test that runs a dry-run of a small PlanBundle using a bridge stub.

--
Generated and drafted by the team; link this document from `haymant/handoff.md` and `haymant/tools.md`.


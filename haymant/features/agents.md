# Agents Reference

This file lists agent-capable components and related modules in the codebase with paths and concise descriptions for developers.

## Index

- AgentTool (main agent runner)
- runAgent (agent runtime helper)
- AgentTool utilities (permissions / finalization / classifier)
 - Built-in agents (GeneralPurpose, StatuslineSetup, Explore, Plan, ClaudeCodeGuide, Verification)
- SkillTool / forked-skill agents
- Teammate / multi-agent spawn (swarms)
- Coordinator (multi-agent orchestration helpers)
- AgentCore (design & composition)
- Handoff & memdir (memory bundles / handoff flow)
- MCP integration (Model Context Protocol)
- Bridge / teleport (IDE & remote sessions)
- LocalAgentTask / background lifecycle
- Agent definitions loader & frontmatter parsing
- Agent-related UI / session storage / transcripts


- **AgentTool (main agent runner):**
	- Paths: `src/tools/AgentTool/AgentTool.tsx`, `src/tools/AgentTool/runAgent.ts`, `src/tools/AgentTool/agentToolUtils.ts`
	- Purpose: Primary tool for spawning and running sub-agents (sync/async, background, forked, teammates).
	- Key symbols: `AgentTool` (build tool), `runAgent()`, `resolveAgentTools()`, `finalizeAgentTool()`.
	- Spawn/usage: Invoked by CLI/`QueryEngine` as a tool call; `Coordinator` and `SkillTool` spawn subagents through it.
	- Tools/skills: Uses the assembled tool pool (`assembleToolPool`) including Bash, FileRead/Edit/Write, SkillTool, MCP tools.
	- Safety: Enforces per-agent permission modes and deny-lists; runs handoff classifiers (`classifyHandoffIfNeeded`).
	- Remote notes: Supports remote launch/teleport and registers remote agent tasks.

- **runAgent (agent runtime helper):**
	- Path: `src/tools/AgentTool/runAgent.ts`
	- Purpose: Subagent lifecycle: build prompts/context, wire MCP clients, run the query loop, persist transcripts, cleanup.
	- Key symbols: `runAgent()`, `initializeAgentMcpServers()`, `getAgentSystemPrompt()`.
	- Spawn/usage: Called by `AgentTool`, forked `SkillTool` runs, and teammate spawn paths.
	- Safety: Initializes per-agent permission contexts and frontmatter hook gating.
	- Remote notes: Merges agent-specific MCP server configs and returns cleanup handles.

- **AgentTool utilities (permissions / finalization / classifier):**
	- Path: `src/tools/AgentTool/agentToolUtils.ts`
	- Purpose: Tool pool resolution, tool filtering, finalization, handoff classification and async lifecycle helpers.
	- Key symbols: `filterToolsForAgent()`, `resolveAgentTools()`, `finalizeAgentTool()`, `classifyHandoffIfNeeded()`.

- **Built-in agents:**
 	- Path: `src/tools/AgentTool/built-in/`
 	- Enumerated agents:
 		- `generalPurposeAgent.ts` — General-purpose worker agent (`GENERAL_PURPOSE_AGENT`).
 		- `statuslineSetup.ts` — Statusline/IDE setup helper (`STATUSLINE_SETUP_AGENT`).
 		- `exploreAgent.ts` — Explore agent for repository research (`EXPLORE_AGENT`).
 		- `planAgent.ts` — Plan-mode decomposition agent (`PLAN_AGENT`).
 		- `claudeCodeGuideAgent.ts` — Code-guide/teaching assistant agent (`CLAUDE_CODE_GUIDE_AGENT`).
 		- `verificationAgent.ts` — Verification/evidence-gathering agent (`VERIFICATION_AGENT`).
 	- Purpose: Specialized agent definitions shipped with the CLI. Some agents are included conditionally based on feature flags or environment (e.g., explore/plan gating, verification feature flag, and entrypoint checks for the CodeGuide agent).
 	- Notes: Each file exposes an `AgentDefinition` with `agentType`, system prompt, allowed/disallowed tools, and registration helpers pulled into `getBuiltInAgents()`.

- **SkillTool / forked-skill agents:**
	- Paths: `src/tools/SkillTool/SkillTool.ts`, `src/tools/SkillTool/prompt.ts`
	- Purpose: Exposes reusable skills; can execute inline or spawn constrained forked agents via `runAgent()`.
	- Safety: Skill frontmatter controls scope; forked skills run with constrained toolsets.

- **Teammate / multi-agent spawn (swarms):**
	- Paths: `src/tools/shared/spawnMultiAgent.ts`, `src/utils/swarm/*`
	- Purpose: Spawn long-running teammate agents (in-process or out-of-process) and manage team registries.
	- Safety: Propagates and enforces permission flags for spawned teammates.

- **Coordinator (multi-agent orchestration helpers):**
	- Path: `src/coordinator/coordinatorMode.ts`
	- Purpose: Orchestrates PlanBundles, schedules agent work, and consolidates results.
	- Spawn/usage: Synthesizes plans and schedules `AgentTool.runAgent` jobs; intended to expose endpoints like `POST /plans/{planId}/execute`.
	- Safety: Restricts worker toolsets and enforces plan-mode gating.

- **AgentCore (design & composition):**
	- Path: `haymant/modules/manual-study/agent-core.md`
	- Purpose: Architectural spec for Agent runtime composition (Scheduler, ToolRegistry, MemoryManager, BridgeManager).

- **Handoff & memdir (memory bundles / handoff flow):**
	- Paths: `src/memdir/`, `haymant/modules/manual-study/handoff.md`, `haymant/schemas/memory-bundle.schema.json`
	- Purpose: Memory/Artifact bundle formats, snapshots, and attach/upload flows used during handoff.
	- Key hooks: `classifyHandoffIfNeeded()` (see `agentToolUtils.ts`).

- **MCP integration (Model Context Protocol):**
	- Paths: `src/services/mcp/*`, `mcp-server/`
	- Purpose: Connect remote tool servers and expose MCP-backed tools into agent tool pools.
	- Key symbols: `connectToServer()`, `fetchToolsForClient()`.

- **Bridge / teleport (IDE & remote sessions):**
	- Paths: `src/bridge/*`, `src/utils/teleport.tsx`
	- Purpose: Bridge ingress/egress, session tokens, and remote agent teleportation.
	- Safety: Issues short-lived `WorkSecret` tokens and enforces authenticated ingress for remote handoffs.

- **LocalAgentTask / background lifecycle:**
	- Path: `src/tasks/LocalAgentTask/LocalAgentTask.tsx`
	- Purpose: Background task abstraction, progress tracking, enqueue/kill helpers for async agents.

- **Agent definitions loader & frontmatter parsing:**
	- Path: `src/tools/AgentTool/loadAgentsDir.ts`
	- Purpose: Loads built-in, plugin, project, and user agent definitions (markdown frontmatter + schema validation).

- **Agent-related UI / session storage / transcripts:**
	- Paths: `src/utils/sessionStorage.ts`, `src/utils/forkedAgent.ts`, `src/tools/AgentTool/UI.tsx`
	- Purpose: Persist transcripts, resume background agents, and render forked-agent UIs.

---

If you want I can expand any entry with exact function signatures, line links, or generate a CSV/JSON export. Tell me which format you prefer.

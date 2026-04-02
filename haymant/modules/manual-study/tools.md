Title: Tools — classification, loading, and agent interactions

Purpose
- Explain how tools are organized, loaded, and invoked by agents in this codebase. Describe (a) built-in tools, (b) internal/extendable tools (skills/plugins), (c) dynamically loaded tools (npx/uvx/claude.json patterns), and (d) remote/MCP-backed tools. Show how the `Coordinator` and sub-agents use tools, how skills relate to tools, and how memory/artifacts flow between tools and agents.

Tool classes (summary)
- Built-in tools: core, first-class implementations shipped in `src/tools/*`. Examples: `FileReadTool`, `FileWriteTool`, `AgentTool`, `SkillTool`. These implement the `Tool` interface in `src/Tool.ts` and include permission checks, UI renderers, and mapping for persistence.
- Internal / extendable tools: tools packaged as part of `skills/` or plugins. Discovered via `src/skills/loadSkillsDir.ts` and `src/utils/plugins/*`. Can be run inline or forked as subagents depending on skill frontmatter.
- Dynamic-load tools: declarative tools referenced in repo metadata (e.g., `claude.json`-style tool manifests) or loaders that spawn external binaries (`npx`/`uvx`). This repo supports deferred loading and `ToolSearch` hooks to fetch tool metadata at runtime.
- Remote / MCP tools: tools backed by remote servers (MCP). These appear in the tool pool with `isMcp: true` and are merged into the local `Tools` via `assembleToolPool()`; invocation proxies calls through MCP clients.

Where tools are defined & discovered (key code pointers)
- `src/Tool.ts` — canonical `Tool` type, defaults, and helpers.
- `src/tools.ts` — assembly of tool pools, deny-rule filtering, merging MCP tools.
- `src/tools/AgentTool/*` — Agent lifecycle, `runAgent`, and built-in agent definitions.
- `src/tools/SkillTool/*` and `src/skills/*` — skill frontmatter parsing and fork/inline execution.
- `src/services/mcp/*` — MCP client/server types and MCP-sourced tools.

How the architecture uses these classes
- At startup `getAllBaseTools()` collects built-in tools. `assembleToolPool()` then merges plugin tools and MCP tools, and strips any denied tools by policy.
- `QueryEngine` constructs a `ToolUseContext` for each turn, injecting `mcpClients`, `memdir` paths, and permission check hooks. The engine passes this context into tool `call()` methods.
- `useCanUseTool()` and `PermissionContext` are consulted before exposing tools to the model or allowing execution. Tools may implement `checkPermissions()` to surface custom gating.

Agent interactions with tools
- Coordinator: high-level orchestrator constructing workflows. It uses a restricted toolset (see `coordinatorMode.ts`) and spawns subagents via `AgentTool.runAgent` when needed. Coordinator may call tools directly for utility tasks (e.g., artifact registration), but usually hands work to subagents for long-running or stateful tasks.
- Sub-agents (via `AgentTool`): run with an agent identity, receive a tailored tool pool (deny/allow rules applied), and invoke tools as part of their turn. Subagents can be forked (new agentId) and their transcript/memdir scoped to a subdir.
- Skill invocations: `SkillTool` maps a skill to either inline behaviour (tool executes and returns a result) or a forked agent execution (`executeForkedSkill`) which runs a constrained `PLAN_AGENT`-style agent and returns aggregated messages.

Tool lifecycle & invocation flow (typical)
1. Tool pool assembled (built-ins + plugins + MCP) → `tools.ts`.
2. QueryEngine / Agent prepares `ToolUseContext` including `sessionId`, `agentId`, `mcpClients`, `memdirPath`.
3. Permission layer (`useCanUseTool`) filters tool exposure and queues asks if required.
4. Model chooses a tool; engine calls tool.call(context, args).
5. Tool may:
   - return quickly with data,
   - stream progress via `ProgressMessage`,
   - spawn a subagent (AgentTool/SkillTool) using `runAgent` helpers, or
   - persist large results to `memdir` and return a reference `ArtifactMeta`.
6. QueryEngine collects tool outputs, converts into assistant messages, and persists artifacts if configured.

Permissions, safety, and classifier hooks
- Tools are gated by permission rules: `permissions.ts` defines allow/deny/ask logic. `useCanUseTool` integrates UI prompts for human approval when required.
- Classifier hooks (`classifyHandoffIfNeeded`) and `checkPermissions` are run for handoffs and tool outputs that could be sensitive. Tools that produce persistent artifacts honor `maxResultSizeChars` and will push large outputs to `memdir` rather than inline.

Skills: how they relate to tools & agents
- Skills are prompt + metadata bundles discovered in `skills/` and parsed via `loadSkillsDir.ts`. Frontmatter fields include `allowedTools`, `model`, `hooks`, and `context` which shape execution.
- `SkillTool` is the runtime bridge: it can execute the skill inline (returning a mapping result) or spin up a forked agent with a constrained toolset to run the skill in isolation. Forked skills are recorded as separate `agentId` transcripts so their memory and outputs remain scoped and auditable.
- Skills provide a mechanism to package knowledge (prompts/templates) + required tools; when invoked they often emit memdir references or artifacts, linking knowledge to persisted artifacts.

Dynamic tools & external runners
- The codebase supports deferred tool discovery and dynamic loading via `ToolSearch` and related hooks. Plugins or repo manifests can declare tools that are resolved at runtime (e.g., an `npx`-based runner). These are added to the pool as deferred tools with `shouldDefer: true` and resolved when invoked.
- Tool authors must supply metadata (call signature, sample prompts, `maxResultSizeChars`, safety hints) so the system can build safe prompts and permission rules before loading/executing the external runner.

Remote tools & MCP integration
- MCP-backed tools are first-class: `assembleToolPool()` injects MCP tools and `Tool` objects mark `isMcp=true`. When invoked, the `Tool.call()` proxy forwards invocation and streams results via MCP client. MCP tools can return `ArtifactMeta` and signed URLs for large artifacts.
- This enables remote capabilities (heavy compute, proprietary connectors) while preserving the tool API and permission checks locally.

Memory and artifacts: linking tools and agents
- Tools may produce large outputs; the `Tool` contract includes `maxResultSizeChars` and `mapToolResultToToolResultBlockParam`. When output exceeds inline threshold, the system writes the result to `memdir` and returns an `ArtifactMeta` reference in the tool result.
- `AgentTool` spawns agents with `agentMemory` helpers that can load memdir snapshots; subagents can rehydrate memory via `memdir` references supplied in `ToolUseContext`.
- `Coordinator` and `AgentTool` use `HandoffRecord`-like metadata to track artifact provenance (producer agent, checksum, ACL).

Design consequences & recommendations
- Prefer small inline tool outputs; use `memdir` references for large artifacts to avoid token/transport bloat.
- Skill authors should declare `allowedTools` to ensure the platform can enforce permissions upfront.
- When adding dynamic/external tools, provide metadata and a safety classifier to avoid accidental privilege escalation.
- Use the MCP pattern for heavy/remote tools; it centralizes auth and auditing while keeping the local runtime lightweight.

Example sequences (ASCII)
- Explorer subagents (discovery):
  Coordinator -> AgentTool.runAgent(EXPLORE_AGENT) x N
  Each Explorer -> FileReadTool, SearchTool -> returns findings -> Coordinator aggregates

- Plan synthesis with a forked skill:
  Coordinator -> SkillTool.executeForkedSkill(plan-synth)
  SkillTool -> runAgent(PLAN_AGENT) (constrained tools)
  PLAN_AGENT -> may call FileReadTool -> emits PlanBundle -> SkillTool returns plan id

- Remote MCP tool invocation:
  Agent -> QueryEngine -> Tool.call() (isMcp)
  QueryEngine -> mcpClient.invoke(toolName, args)
  mcpClient streams progress -> QueryEngine forwards as ProgressMessage

Files to inspect for implementation
- `src/Tool.ts`, `src/tools.ts`, `src/tools/AgentTool`, `src/tools/SkillTool`, `src/skills`, `src/services/mcp`, `src/memdir`, `src/hooks/toolPermission`.

Next steps I can take
- Add a call graph or Mermaid diagram for tool→agent interactions in this repo (small or detailed).
- Create a checklist and small unit tests for ensuring `SkillTool` preserves `allowedTools` and that memdir references are produced for large outputs.

**Call Graph (Mermaid)**

```mermaid
graph LR
  subgraph Orchestrator
    Coordinator["Coordinator"]
    QueryEngine["QueryEngine"]
  end

  subgraph Tools
    FileRead["FileReadTool"]
    FileWrite["FileWriteTool"]
    SkillTool["SkillTool"]
    AgentToolComp["AgentTool"]
    MCP["MCP (remote tools)"]
  end

  subgraph Agents
    Explorer["Explorer Agent"]
    PlanAgent["Plan Agent"]
    ForkedAgent["Forked Skill Agent"]
  end

  subgraph Storage
    Memdir["memdir"]
    ArtifactStore["Artifact Store"]
  end

  Coordinator -->|spawns| AgentToolComp
  AgentToolComp -->|"runAgent()"| Explorer
  AgentToolComp -->|"runAgent()"| PlanAgent

  Explorer -->|calls read/search| FileRead
  Explorer -->|writes excerpts| Memdir
  FileRead -->|returns data| QueryEngine

  PlanAgent -->|invokes skill| SkillTool
  SkillTool -->|forks| ForkedAgent
  ForkedAgent -->|may call| FileRead
  ForkedAgent -->|produces artifact| ArtifactStore
  ArtifactStore -->|returns ref| PlanAgent

  QueryEngine -->|invokes tool| SkillTool
  QueryEngine -->|invokes tool| FileWrite
  SkillTool -->|proxy| MCP
  MCP -->|streams results| QueryEngine

  AnyTool["Tool"] -.->|large output -> persist| Memdir
  AnyTool -.->|artifact meta| ArtifactStore

  Coordinator -->|records| Memdir
  Coordinator -->|records HandoffRecord| ArtifactStore

  classDef orchestrator fill:#33f,stroke:#333,stroke-width:1px;
  classDef tools fill:#929,stroke:#333,stroke-width:1px;
  classDef agents fill:#992,stroke:#333,stroke-width:1px;
  classDef storage fill:#222,stroke:#333,stroke-width:1px;

  class Coordinator,QueryEngine orchestrator;
  class FileRead,FileWrite,SkillTool,AgentToolComp,MCP tools;
  class Explorer,PlanAgent,ForkedAgent agents;
  class Memdir,ArtifactStore storage;
```

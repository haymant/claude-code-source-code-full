Features Reference

This file lists top-level product and UX features implemented across the repo. Each entry is a developer-facing description: where the feature lives, what it does, and notable symbols or implementation notes.

## Index

- Companion / Buddy
- CLI (Ink) UI and Prompt Input
- Web UI (Next.js app)
- Query Engine (LLM runtime)
- Tool System (tools registry + assemble)
- Skills System (bundled skills + SkillTool)
- Agent runtime & Plan Mode (Coordinator)
- Handoff & Memory (memdir)
- Bridge / Teleport (IDE integration)
- MCP integration (mcp-server + services)
- Background Tasks & LocalAgentTask
- Notifications & Teasers
- Voice & Audio features
- Vim Mode & Keybindings
- Plugins & Extension points
- Companion Assets & Sprites

---

- **Companion / Buddy:**
	- Path: [src/buddy](src/buddy)
	- Purpose: A small persistent companion that sits beside the user's input box, renders a sprite and short speech bubbles, accepts simple user-directed mentions (by name), and exposes intro attachments and teaser notifications.
	- Key symbols: `getCompanion()`, `roll()`, `CompanionSprite`, `getCompanionIntroAttachment`, `findBuddyTriggerPositions`.
	- Notes: Feature-gated with `feature('BUDDY')`. Implementation spans deterministic companion generation (`companion.ts`), UI rendering (`CompanionSprite.tsx`), prompt attachment helpers (`prompt.ts`), sprite frames (`sprites.ts`), and types/constants (`types.ts`). Not a Skill/Agent/Tool — a client-side feature integrated into the message/attachment pipeline.

- **CLI (Ink) UI and Prompt Input:**
	- Path: `src/ink.js`, `src/components/PromptInput/`, `src/cli/`, `src/main.tsx`
	- Purpose: Terminal UI layer built on Ink that powers the interactive REPL, input box, prompt rendering, selection footers, and command entry flow.
	- Key symbols: `PromptInput`, `PromptInputFooter`, `useTerminalSize`, `interactiveHelpers`.
	- Notes: Provides hooks for companion reserved columns and input-trigger detection; many features integrate directly with this layer (attachments, teasers, companion UI).

- **Web UI (Next.js app):**
	- Path: `web/app/`, `web/components/`
	- Purpose: Browser-based UI for the product (dashboard, web components, demo pages). Mirrors many CLI features but adapted for web contexts.
	- Key symbols: `web/app/(...)` components, API routes in `web/`.

- **Query Engine (LLM runtime):**
	- Path: `src/QueryEngine.ts`, `src/query.ts`
	- Purpose: Central LLM interaction loop and streaming logic — constructs prompts, invokes tools, coordinates retries and streaming output to the UI.
	- Key symbols: `QueryEngine`, `runQuery`, streaming helpers.

- **Tool System (tools registry + assemble):**
	- Path: `src/Tool.ts`, `src/tools.ts`, `src/tools/`
	- Purpose: Pluggable tool registry and execution surface (BashTool, FileEditTool, AgentTool, SkillTool, MCP tools, etc.). Tools are first-class capabilities invoked from prompts.
	- Key symbols: `Tool` type, `assembleToolPool()`, per-tool implementations under `src/tools/`.
	- Notes: Not a single product feature but the capability layer that many features use.

- **Skills System (bundled skills + SkillTool):**
	- Path: `src/skills/bundled/`, `src/tools/SkillTool/`
	- Purpose: Reusable higher-level actions (skills) that can be run inline or spawn constrained forked agents via `SkillTool`. Examples: `remember`, `batch`, `simplify`, `verify`.
	- Key symbols: `registerBundledSkill()`, `SkillTool`, `initBundledSkills()`.

- **Agent runtime & Plan Mode (Coordinator):**
	- Path: `src/tools/AgentTool/`, `src/coordinator/`, `src/tasks/LocalAgentTask/`
	- Purpose: Multi-agent orchestration, run/fork agents, schedule plan-mode jobs, and provide lifecycle management for background agents.
	- Key symbols: `AgentTool`, `runAgent()`, `Coordinator`, `LocalAgentTask`.
	- Notes: Exposes plan-mode UX and server endpoints (Coordinator scaffolds) and ties into handoff/memdir formats.

- **Handoff & Memory (memdir):**
	- Path: `src/memdir/`, `haymant/schemas/`, `haymant/manual/handoff.md`
	- Purpose: Serialize and persist memory/artifact bundles used for handoff between agents and for long-term memory; defines Snapshot/MemoryBundle formats.
	- Key symbols: memory bundle schemas, `classifyHandoffIfNeeded()` (agentToolUtils).

- **Bridge / Teleport (IDE integration):**
	- Path: `src/bridge/`, `src/utils/teleport.tsx`
	- Purpose: IDE bridge and remote session integration; provides teleport/short-lived tokens and session handoff to remote clients.
	- Key symbols: bridge entrypoints, session tokens, JWT handling.

- **MCP integration (mcp-server + services):**
	- Path: `mcp-server/`, `src/services/mcp/`
	- Purpose: Model Context Protocol servers and clients that expose remote tool servers and enable rich tooling for agents (file servers, exec bridges, etc.).
	- Key symbols: `connectToServer()`, `fetchToolsForClient()`, `mcp-server` Docker/packaging.

- **Background Tasks & LocalAgentTask:**
	- Path: `src/tasks/LocalAgentTask/`, `src/tasks/`
	- Purpose: Enqueue, run, and monitor background work (long-running agents, job queues, progress reporting), including kill/retry mechanics.

- **Notifications & Teasers:**
	- Path: `src/context/notifications.js`, `src/buddy/useBuddyNotification.tsx`
	- Purpose: System for ephemeral UI notifications, teaser banners (e.g., `/buddy`) and immediate UI prompts.
	- Key symbols: `useNotifications`, `addNotification`, `removeNotification`.

- **Voice & Audio features:**
	- Path: `src/voice/`, `src/voice/*`
	- Purpose: Voice input, voice-mode, and companion audio hooks where applicable.

- **Vim Mode & Keybindings:**
	- Path: `src/vim/`, `src/keybindings/`
	- Purpose: Editor-mode integrations (vim-like bindings) and command discovery helpers.

- **Plugins & Extension points:**
	- Path: `src/plugins/`, `src/hooks/`, `src/components/`
	- Purpose: Plugin subsystem for extending agents, tools, and UI via contributed modules and hook points.

- **Companion Assets & Sprites:**
	- Path: `src/buddy/sprites.ts`, `src/buddy/types.ts`
	- Purpose: Sprite frames, face rendering, rarity colors, and asset helpers backing the Companion UI.

---

If you want, I can expand any entry with exact function signatures and line anchors (e.g., `src/buddy/CompanionSprite.tsx#L1-L200`) or export this as JSON/CSV for automated ingestion—tell me which format.

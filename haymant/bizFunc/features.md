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

---

**Hidden / Internal-only Features (Build/runtime gated)**

These are features that are removed or disabled for public builds via compile-time tree-shaking and runtime guards. The list below shows the gating pattern, brief behavior, and representative code anchors.

- **Compile-time feature gating (`feature()` / Bun bundle):**
	- Pattern: `import { feature } from 'bun:bundle'` and `if (feature('FLAG')) { ... }` or `const X = feature('FLAG') ? require('./x') : () => ({})` — Bun's bundler performs dead-code elimination when `feature('FLAG')` is false at build time.
	- Representative anchors: [src/QueryEngine.ts](src/QueryEngine.ts#L1), [src/utils/messages.ts](src/utils/messages.ts#L1), [src/state/AppState.tsx](src/state/AppState.tsx#L16), [src/types/bun-bundle.d.ts](src/types/bun-bundle.d.ts#L1).

- **Runtime user-type guards (`process.env.USER_TYPE`):**
	- Pattern: runtime checks that include/exclude internal-only tools, skills, and prompts for Anthropic employees (e.g., `process.env.USER_TYPE === 'ant'`).
	- Representative anchors: [src/tools.ts](src/tools.ts#L214-L216), [src/setup.ts](src/setup.ts#L337), [src/utils/messages.ts](src/utils/messages.ts#L2687).

- **Feature/experiment flags (GrowthBook / cached helpers):**
	- Pattern: `getFeatureValue_CACHED_MAY_BE_STALE('flag', default)` gates runtime behavior and telemetry-driven rollouts.
	- Representative anchors: [src/utils/messages.ts](src/utils/messages.ts#L240-L246).

- **Examples of internal-only or gated features:**
**Complete list of internal-only or gated features:**

The repository uses Bun compile-time `feature()` flags and runtime guards to gate internal or experimental capabilities. Below is the complete set of flags found in `src/` with a one-line description and a representative code anchor.

- `ABLATION_BASELINE`: internal test/ablation baseline flag. Anchor: [src/entrypoints/cli.tsx](src/entrypoints/cli.tsx#L21)
- `AGENT_MEMORY_SNAPSHOT`: enable agent memory snapshotting. Anchor: [src/main.tsx](src/main.tsx#L2258)
- `AGENT_TRIGGERS`: enable scheduled/triggered agents. Anchor: [src/cli/print.ts](src/cli/print.ts#L365)
- `AGENT_TRIGGERS_REMOTE`: remote agent triggers support. Anchor: [src/skills/bundled/index.ts](src/skills/bundled/index.ts#L56)
- `ALLOW_TEST_VERSIONS`: allows test-version flows in installers. Anchor: [src/utils/nativeInstaller/download.ts](src/utils/nativeInstaller/download.ts#L124)
- `ANTI_DISTILLATION_CC`: classifier/anti-distillation controls in API paths. Anchor: [src/services/api/claude.ts](src/services/api/claude.ts#L303)
- `AUTO_THEME`: automatic theme switching. Anchor: [src/components/design-system/ThemeProvider.tsx](src/components/design-system/ThemeProvider.tsx#L65)
- `AWAY_SUMMARY`: away-summary / digest features. Anchor: [src/hooks/useAwaySummary.ts](src/hooks/useAwaySummary.ts#L54)
- `BASH_CLASSIFIER`: auto classifier for Bash commands + permission suggestions. Anchor: [src/cli/structuredIO.ts](src/cli/structuredIO.ts#L72)
- `BG_SESSIONS`: background session tracking. Anchor: [src/commands/exit/exit.tsx](src/commands/exit/exit.tsx#L18)
- `BREAK_CACHE_COMMAND`: developer cache invalidation command. Anchor: [src/context.ts](src/context.ts#L131)
- `BRIDGE_MODE`: IDE bridge / teleport features. Anchor: [src/bridge/bridgeEnabled.ts](src/bridge/bridgeEnabled.ts#L25)
- `BUDDY`: companion (pet) UI and teaser attachments. Anchor: [src/buddy/CompanionSprite.tsx](src/buddy/CompanionSprite.tsx#L168)
- `BUILDING_CLAUDE_APPS`: tooling for building Claude apps. Anchor: [src/skills/bundled/index.ts](src/skills/bundled/index.ts#L64)
- `BUILTIN_EXPLORE_PLAN_AGENTS`: include built-in explore/plan agents. Anchor: [src/tools/AgentTool/builtInAgents.ts](src/tools/AgentTool/builtInAgents.ts#L14)
- `BYOC_ENVIRONMENT_RUNNER`: BYOC (bring-your-own-container) runner support. Anchor: [src/entrypoints/cli.tsx](src/entrypoints/cli.tsx#L226)
- `CACHED_MICROCOMPACT`: cached micro-compact config for prompts. Anchor: [src/constants/prompts.ts](src/constants/prompts.ts#L66)
- `CCR_AUTO_CONNECT`: remote CCR auto-connect helpers. Anchor: [src/bridge/bridgeEnabled.ts](src/bridge/bridgeEnabled.ts#L186)
- `CCR_MIRROR`: CCR mirror features. Anchor: [src/bridge/bridgeEnabled.ts](src/bridge/bridgeEnabled.ts#L198)
- `CCR_REMOTE_SETUP`: remote setup commands. Anchor: [src/commands.ts](src/commands.ts#L91)
- `CHICAGO_MCP`: MCP integrations for Chicago environment. Anchor: [src/entrypoints/cli.tsx](src/entrypoints/cli.tsx#L86)
- `COMMIT_ATTRIBUTION`: commit attribution telemetry and UI. Anchor: [src/cli/print.ts](src/cli/print.ts#L809)
- `COMPACTION_REMINDERS`: compact/reminder helpers for mem compaction. Anchor: [src/utils/attachments.ts](src/utils/attachments.ts#L922)
- `CONNECTOR_TEXT`: connector text summarization beta. Anchor: [src/constants/betas.ts](src/constants/betas.ts#L23)
- `CONTEXT_COLLAPSE`: UI/context collapse helpers. Anchor: [src/commands/context/context-noninteractive.ts](src/commands/context/context-noninteractive.ts#L50)
- `COORDINATOR_MODE`: multi-session / coordinator server mode. Anchor: [src/QueryEngine.ts](src/QueryEngine.ts#L115)
- `COWORKER_TYPE_TELEMETRY`: coworker type telemetry. Anchor: [src/services/analytics/metadata.ts](src/services/analytics/metadata.ts#L603)
- `DAEMON`: background daemon/bridge behavior. Anchor: [src/commands.ts](src/commands.ts#L77)
- `DIRECT_CONNECT`: direct connection helpers for clients. Anchor: [src/main.tsx](src/main.tsx#L548)
- `DOWNLOAD_USER_SETTINGS`: enable downloading user settings. Anchor: [src/cli/print.ts](src/cli/print.ts#L511)
- `DUMP_SYSTEM_PROMPT`: debug system-prompt dump support. Anchor: [src/entrypoints/cli.tsx](src/entrypoints/cli.tsx#L53)
- `ENHANCED_TELEMETRY_BETA`: enhanced telemetry collection. Anchor: [src/utils/telemetry/sessionTracing.ts](src/utils/telemetry/sessionTracing.ts#L9)
- `EXPERIMENTAL_SKILL_SEARCH`: experimental skill search/indexing. Anchor: [src/commands.ts](src/commands.ts#L96)
- `EXTRACT_MEMORIES`: memory extraction / snippet features. Anchor: [src/cli/print.ts](src/cli/print.ts#L374)
- `FILE_PERSISTENCE`: track and persist file state per-turn. Anchor: [src/cli/print.ts](src/cli/print.ts#L2134)
- `FORK_SUBAGENT`: allow forking constrained subagents. Anchor: [src/commands/branch/index.ts](src/commands/branch/index.ts#L8)
- `HARD_FAIL`: developer hard-fail paths used in testing. Anchor: [src/main.tsx](src/main.tsx#L3870)
- `HISTORY_PICKER`: UI to pick from history segments. Anchor: [src/components/PromptInput/PromptInput.tsx](src/components/PromptInput/PromptInput.ts#L1721)
- `HISTORY_SNIP`: history snip/compaction feature. Anchor: [src/QueryEngine.ts](src/QueryEngine.ts#L122)
- `HOOK_PROMPTS`: hook-driven prompt attachments. Anchor: [src/screens/REPL.tsx](src/screens/REPL.tsx#L2520)
- `IS_LIBC_GLIBC`: libc detection (glibc). Anchor: [src/utils/envDynamic.ts](src/utils/envDynamic.ts#L54)
- `IS_LIBC_MUSL`: libc detection (musl). Anchor: [src/utils/envDynamic.ts](src/utils/envDynamic.ts#L53)
- `KAIROS`: assistant-mode / proactive autonomous flows (dream/autosave). Anchor: [src/bridge/bridgeMain.ts](src/bridge/bridgeMain.ts#L1523)
- `KAIROS_CHANNELS`: channel integration for KAIROS. Anchor: [src/components/LogoV2/ChannelsNotice.tsx](src/components/LogoV2/ChannelsNotice.tsx#L3)
- `KAIROS_GITHUB_WEBHOOKS`: GitHub webhook integration for KAIROS. Anchor: [src/commands.ts](src/commands.ts#L101)
- `LODESTONE`: feature flag used in interactive helpers (internal). Anchor: [src/interactiveHelpers.tsx](src/interactiveHelpers.tsx#L176)
- `MCP_RICH_OUTPUT`: richer MCP output rendering/UI. Anchor: [src/tools/MCPTool/UI.tsx](src/tools/MCPTool/UI.tsx#L51)
- `MCP_SKILLS`: enable skills over MCP. Anchor: [src/commands.ts](src/commands.ts#L550)
- `MEMORY_SHAPE_TELEMETRY`: telemetry for memory-shape instrumentation. Anchor: [src/memdir/findRelevantMemories.ts](src/memdir/findRelevantMemories.ts#L66)
- `MESSAGE_ACTIONS`: keyboard message-actions UX. Anchor: [src/keybindings/defaultBindings.ts](src/keybindings/defaultBindings.ts#L88)
- `MONITOR_TOOL`: monitor/long-running tool support. Anchor: [src/components/permissions/PermissionRequest.tsx](src/components/permissions/PermissionRequest.tsx#L40)
- `NATIVE_CLIENT_ATTESTATION`: native client attestation header toggles. Anchor: [src/constants/system.ts](src/constants/system.ts#L82)
- `NATIVE_CLIPBOARD_IMAGE`: native clipboard image paste support. Anchor: [src/utils/imagePaste.ts](src/utils/imagePaste.ts#L101)
- `NEW_INIT`: new project init flow. Anchor: [src/commands/init.ts](src/commands/init.ts#L230)
- `OVERFLOW_TEST_TOOL`: developer overflow/test tool entry. Anchor: [src/tools.ts](src/tools.ts#L107)
- `PERFETTO_TRACING`: perfetto tracing instrumentation. Anchor: [src/utils/telemetry/perfettoTracing.ts](src/utils/telemetry/perfettoTracing.ts#L260)
- `POWERSHELL_AUTO_MODE`: PowerShell auto-mode behaviors. Anchor: [src/utils/permissions/permissions.ts](src/utils/permissions/permissions.ts#L574)
- `PROACTIVE`: proactive/autonomous agent behaviors. Anchor: [src/cli/print.ts](src/cli/print.ts#L362)
- `PROMPT_CACHE_BREAK_DETECTION`: detection for prompt-cache breakages. Anchor: [src/commands/compact/compact.ts](src/commands/compact/compact.ts#L67)
- `QUICK_SEARCH`: quick-search UX helpers. Anchor: [src/components/PromptInput/PromptInput.tsx](src/components/PromptInput/PromptInput.ts#L1701)
- `REACTIVE_COMPACT`: reactive compaction pipeline. Anchor: [src/commands/compact/compact.ts](src/commands/compact/compact.ts#L35)
- `REVIEW_ARTIFACT`: artifact review skill/UI. Anchor: [src/components/permissions/PermissionRequest.tsx](src/components/permissions/PermissionRequest.tsx#L36)
- `RUN_SKILL_GENERATOR`: tooling to run skill generator. Anchor: [src/skills/bundled/index.ts](src/skills/bundled/index.ts#L73)
- `SELF_HOSTED_RUNNER`: self-hosted runner support. Anchor: [src/entrypoints/cli.tsx](src/entrypoints/cli.tsx#L238)
- `SHOT_STATS`: UI shot statistics. Anchor: [src/components/Stats.tsx](src/components/Stats.tsx#L391)
- `SKILL_IMPROVEMENT`: skill-improvement telemetry/hooks. Anchor: [src/utils/hooks/skillImprovement.ts](src/utils/hooks/skillImprovement.ts#L177)
- `SLOW_OPERATION_LOGGING`: slow operation logging instrumentation. Anchor: [src/utils/slowOperations.ts](src/utils/slowOperations.ts#L157)
- `SSH_REMOTE`: SSH remote helpers. Anchor: [src/main.tsx](src/main.tsx#L577)
- `STREAMLINED_OUTPUT`: compact/streamlined output formatting. Anchor: [src/cli/print.ts](src/cli/print.ts#L857)
- `TEAMMEM`: team memory paths and prompts. Anchor: [src/components/memory/MemoryFileSelector.tsx](src/components/memory/MemoryFileSelector.ts#L29)
- `TEMPLATES`: templates/job-classifier integrations. Anchor: [src/entrypoints/cli.tsx](src/entrypoints/cli.tsx#L212)
- `TERMINAL_PANEL`: terminal panel/global keybinding panel. Anchor: [src/hooks/useGlobalKeybindings.tsx](src/hooks/useGlobalKeybindings.tsx#L211)
- `TOKEN_BUDGET`: token budget guidance & enforcement. Anchor: [src/components/PromptInput/PromptInput.tsx](src/components/PromptInput/PromptInput.ts#L534)
- `TORCH`: experimental CLI command for Torch features. Anchor: [src/commands.ts](src/commands.ts#L107)
- `TRANSCRIPT_CLASSIFIER`: transcript classification & auto-mode. Anchor: [src/cli/print.ts](src/cli/print.ts#L1067)
- `TREE_SITTER_BASH`: tree-sitter Bash parser integration. Anchor: [src/utils/bash/parser.ts](src/utils/bash/parser.ts#L51)
- `TREE_SITTER_BASH_SHADOW`: shadown tree-sitter bash mode for classifier tests. Anchor: [src/tools/BashTool/bashPermissions.ts](src/tools/BashTool/bashPermissions.ts#L1683)
- `UDS_INBOX`: UDS inbox / peer messaging feature. Anchor: [src/cli/print.ts](src/cli/print.ts#L2685)
- `ULTRAPLAN`: ultra plan/plan-mode variant. Anchor: [src/commands.ts](src/commands.ts#L104)
- `ULTRATHINK`: enhanced thinking/autonomy mode. Anchor: [src/utils/thinking.ts](src/utils/thinking.ts#L20)
- `UNATTENDED_RETRY`: retry/backoff for unattended API calls. Anchor: [src/services/api/withRetry.ts](src/services/api/withRetry.ts#L101)
- `UPLOAD_USER_SETTINGS`: allow uploading user settings. Anchor: [src/main.tsx](src/main.tsx#L963)
- `VERIFICATION_AGENT`: verification/review agent flows. Anchor: [src/constants/prompts.ts](src/constants/prompts.ts#L391)
- `VOICE_MODE`: voice input mode and provider. Anchor: [src/commands.ts](src/commands.ts#L80)
- `WEB_BROWSER_TOOL`: web browser tool integrations. Anchor: [src/main.tsx](src/main.tsx#L1571)
- `WORKFLOW_SCRIPTS`: user/workflow script support. Anchor: [src/commands.ts](src/commands.ts#L86)

- **Training-data / safety toggles (strict modes):**
	- Pattern: runtime flags that change whether the runtime injects synthetic placeholders or rejects (strict mode). Example: `getStrictToolResultPairing()` controls whether `ensureToolResultPairing` inserts `SYNTHETIC_TOOL_RESULT_PLACEHOLDER` or throws.
	- Representative anchors: [src/bootstrap/state.ts](src/bootstrap/state.ts#L1093), [src/utils/messages.ts](src/utils/messages.ts#L5127-L5390).

**Notes on publishing:**
- Build-time removal via `feature()` prevents internal-only modules from even being included in the bundle; runtime `USER_TYPE` guards further exclude runtime-only artifacts and tools that may still be present in source but not activated.
- For auditability, the code logs gating/repair events (e.g., `tengu_tool_result_pairing_repaired`) so owners can detect when synthetic inserts or gated paths run in practice.

If you want, I can (1) add a short `haymant/keys/hidden-features.md` file summarizing each feature with these anchors and a recommended public-safe config, and (2) trace an example end-to-end (flag set → bun build behavior → runtime state) for one feature like `BUDDY` or `BASH_CLASSIFIER`. Tell me which feature to trace first.

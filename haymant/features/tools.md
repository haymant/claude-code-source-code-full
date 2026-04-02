# Tools Reference

Compact reference listing prominent built-in tools, locations, and short descriptions for developers and integrators.

## Index

- AgentTool (agent runner)
- SkillTool
- BashTool
- FileRead / FileWrite / FileEdit
- WebFetch / WebSearch
- MCP-related tools (MCPTool, ListMcpResources, ReadMcpResource)
- LSPTool
- REPLTool (ant-only)
- Task tools (TaskCreate/TaskGet/TaskList/TaskStop)
- Plan-mode tools (EnterPlanMode / ExitPlanMode)
- Worktree tools (EnterWorktree / ExitWorktree)
- ToolSearch / Grep / Glob
- NotebookEdit / BriefTool / SyntheticOutput
- AskUserQuestion / ToolSearchTool / RemoteTrigger
- PowerShellTool (platform conditional)
- ScheduleCron / RemoteTrigger / SleepTool (feature flags)


- **AgentTool (agent runner):**
	- Path: [src/tools/AgentTool/AgentTool.tsx](src/tools/AgentTool/AgentTool.tsx), [src/tools/AgentTool/runAgent.ts](src/tools/AgentTool/runAgent.ts)
	- Purpose: Primary tool to spawn and manage subagents, background agents, and forked agents. Integrates with MCP, tool pools, and the LocalAgentTask lifecycle.

- **SkillTool:**
	- Path: [src/tools/SkillTool/SkillTool.ts](src/tools/SkillTool/SkillTool.ts)
	- Purpose: Exposes user-defined SKILL.md workflows as callable tools; supports inline and forked execution modes.

- **BashTool:**
	- Path: [src/tools/BashTool/BashTool.tsx](src/tools/BashTool/BashTool.tsx)
	- Purpose: Shell command execution wrapper with safety checks, sandboxing hints, and destructive-command warnings.

- **FileReadTool / FileWriteTool / FileEditTool:**
	- Paths: [src/tools/FileReadTool/FileReadTool.ts](src/tools/FileReadTool/FileReadTool.ts), [src/tools/FileWriteTool/FileWriteTool.ts](src/tools/FileWriteTool/FileWriteTool.ts), [src/tools/FileEditTool/FileEditTool.ts](src/tools/FileEditTool/FileEditTool.ts)
	- Purpose: Primitive filesystem tools for reading, writing, and applying edits. Include size/limit policies and prompt helpers.

- **WebFetchTool / WebSearchTool:**
	- Paths: [src/tools/WebFetchTool/WebFetchTool.ts](src/tools/WebFetchTool/WebFetchTool.ts), [src/tools/WebSearchTool/WebSearchTool.ts](src/tools/WebSearchTool/WebSearchTool.ts)
	- Purpose: HTTP fetch and indexed web search helpers with preapproved host lists and safety classifications.

- **MCP-related tools:**
	- Paths: [src/tools/MCPTool/MCPTool.ts](src/tools/MCPTool/MCPTool.ts), [src/tools/ListMcpResourcesTool/ListMcpResourcesTool.ts](src/tools/ListMcpResourcesTool/ListMcpResourcesTool.ts), [src/tools/ReadMcpResourceTool/ReadMcpResourceTool.ts](src/tools/ReadMcpResourceTool/ReadMcpResourceTool.ts)
	- Purpose: Discovery and consumption of MCP-hosted tools/resources. Used to extend agent tool pools with remote capabilities.

- **LSPTool:**
	- Path: [src/tools/LSPTool/LSPTool.ts](src/tools/LSPTool/LSPTool.ts)
	- Purpose: Language Server Protocol integrations (code symbol search, formatting helpers) when enabled via env flags.

- **REPLTool (ant-only):**
	- Path: [src/tools/REPLTool/REPLTool.ts](src/tools/REPLTool/REPLTool.ts)
	- Purpose: Embedded REPL for running code snippets and wrapping primitive tools during REPL mode. Conditionally included for internal builds.

- **Task tools:**
	- Paths: [src/tools/TaskCreateTool/TaskCreateTool.ts](src/tools/TaskCreateTool/TaskCreateTool.ts), [src/tools/TaskGetTool/TaskGetTool.ts](src/tools/TaskGetTool/TaskGetTool.ts), [src/tools/TaskListTool/TaskListTool.ts](src/tools/TaskListTool/TaskListTool.ts), [src/tools/TaskStopTool/TaskStopTool.ts](src/tools/TaskStopTool/TaskStopTool.ts)
	- Purpose: Create/inspect/manage background tasks and agent-run jobs. Used by Coordinator and background-worker invocations.

- **Plan-mode tools (Enter/Exit):**
	- Paths: [src/tools/EnterPlanModeTool/EnterPlanModeTool.ts](src/tools/EnterPlanModeTool/EnterPlanModeTool.ts), [src/tools/ExitPlanModeTool/ExitPlanModeV2Tool.ts](src/tools/ExitPlanModeTool/ExitPlanModeV2Tool.ts)
	- Purpose: Tools to drive plan-mode flows: enter plan mode for decomposition and exit to present a canonical PlanBundle.

- **Worktree tools (EnterWorktree / ExitWorktree):**
	- Paths: [src/tools/EnterWorktreeTool/EnterWorktreeTool.ts](src/tools/EnterWorktreeTool/EnterWorktreeTool.ts), [src/tools/ExitWorktreeTool/ExitWorktreeTool.ts](src/tools/ExitWorktreeTool/ExitWorktreeTool.ts)
	- Purpose: Helpers to run isolated worktree contexts for agents (used by batch and worktree-mode agents).

- **ToolSearchTool / ToolSearch / Tool helpers:**
	- Path: [src/tools/ToolSearchTool/ToolSearchTool.ts](src/tools/ToolSearchTool/ToolSearchTool.ts), [src/utils/toolSearch.ts](src/utils/toolSearch.ts)
	- Purpose: Allow the model to discover available tools and thresholds for enabling tool-search UI.

- **GrepTool / GlobTool:**
	- Paths: [src/tools/GrepTool/GrepTool.ts](src/tools/GrepTool/GrepTool.ts), [src/tools/GlobTool/GlobTool.ts](src/tools/GlobTool/GlobTool.ts)
	- Purpose: Codebase search primitives used in place of embedded platform search when not available.

- **NotebookEditTool / BriefTool / SyntheticOutputTool:**
	- Paths: [src/tools/NotebookEditTool/NotebookEditTool.ts](src/tools/NotebookEditTool/NotebookEditTool.ts), [src/tools/BriefTool/BriefTool.ts](src/tools/BriefTool/BriefTool.ts), [src/tools/SyntheticOutputTool/SyntheticOutputTool.ts](src/tools/SyntheticOutputTool/SyntheticOutputTool.ts)
	- Purpose: Notebook editing, brief generation/upload helpers, and synthetic output tooling for structured responses.

- **AskUserQuestionTool / RemoteTrigger / ScheduleCronTool:**
	- Paths: [src/tools/AskUserQuestionTool/AskUserQuestionTool.ts](src/tools/AskUserQuestionTool/AskUserQuestionTool.ts), [src/tools/RemoteTriggerTool/RemoteTriggerTool.ts](src/tools/RemoteTriggerTool/RemoteTriggerTool.ts), [src/tools/ScheduleCronTool/CronCreateTool.ts](src/tools/ScheduleCronTool/CronCreateTool.ts)
	- Purpose: Interactive user prompts, remote trigger handling, and cron/scheduled agent creation (feature-gated).

- **PowerShellTool:**
	- Path: [src/tools/PowerShellTool/PowerShellTool.tsx](src/tools/PowerShellTool/PowerShellTool.tsx)
	- Purpose: Platform-specific shell tool for Windows/PowerShell flows; enabled via detection helpers.


---

Notes: The canonical tool lists and assembly logic live in [src/tools.ts](src/tools.ts). Use `assembleToolPool()` to see how built-ins and MCP tools are combined and filtered by deny rules.

If you want line-linked anchors for each tool entry or a JSON export, tell me which format you prefer.

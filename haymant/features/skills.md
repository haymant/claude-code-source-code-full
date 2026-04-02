# Skills Reference

This file lists bundled and notable skill implementations with paths and concise descriptions for developers.

## Index

- batch
- remember
- simplify
- skillify
- verify (verify + verifyContent)
- debug
- keybindings
- loremIpsum
- stuck
- updateConfig
- claudeApi / claudeApiContent
- claudeInChrome
- scheduleRemoteAgents / loop
- mcpSkillBuilders


- **batch:**
	- Path: [src/skills/bundled/batch.ts](src/skills/bundled/batch.ts)
	- Purpose: Orchestrates large parallelizable changes by planning work units, entering plan mode, and spawning many background worker agents. Designed for mechanical migrations and bulk refactors.
	- Key symbols: `registerBatchSkill`, prompt builder, worker template.
	- Notes: Uses `AgentTool`, `SkillTool`, and plan-mode enter/exit tools; enforces git/worktree isolation and e2e verification steps.

- **remember:**
	- Path: [src/skills/bundled/remember.ts](src/skills/bundled/remember.ts)
	- Purpose: Reviews auto-memory layers and proposes promotions to `CLAUDE.md`/`CLAUDE.local.md` or team memory. Produces a structured report rather than making changes.
	- Key symbols: `registerRememberSkill`, `SKILL_PROMPT`.
	- Notes: Guarded by `USER_TYPE` and `isAutoMemoryEnabled()`.

- **simplify:**
	- Path: [src/skills/bundled/simplify.ts](src/skills/bundled/simplify.ts)
	- Purpose: Launches a focused multi-agent code review (reuse, quality, efficiency) and applies fixes. Spawns multiple review agents and aggregates results.
	- Key symbols: `registerSimplifySkill`, multi-agent review phases.

- **skillify:**
	- Path: [src/skills/bundled/skillify.ts](src/skills/bundled/skillify.ts)
	- Purpose: Captures an interactive session as a reusable SKILL.md (interactive interview flow using AskUserQuestion). Extracts session memory and user messages to synthesize a skill.
	- Key symbols: `registerSkillifySkill`, session memory helpers, `getPromptForCommand` that builds SKILL.md content.

- **verify:**
	- Path: [src/skills/bundled/verify.ts](src/skills/bundled/verify.ts), [src/skills/bundled/verifyContent.ts](src/skills/bundled/verifyContent.ts)
	- Purpose: Structured verification workflow for changes (examples + e2e recipes embedded). Extracts example files and prompts to disk for model use.
	- Key symbols: `registerVerifySkill`, `SKILL_FILES` extraction.

- **debug:**
	- Path: [src/skills/bundled/debug.ts](src/skills/bundled/debug.ts)
	- Purpose: Utilities for debugging agent flows, introspecting state, and generating diagnostic prompts.

- **keybindings:**
	- Path: [src/skills/bundled/keybindings.ts](src/skills/bundled/keybindings.ts)
	- Purpose: Help users discover / register editor keybindings and integrate with the CLI's keybinding helpers.

- **loremIpsum:**
	- Path: [src/skills/bundled/loremIpsum.ts](src/skills/bundled/loremIpsum.ts)
	- Purpose: Small utility skill for generating placeholder text (useful for UI demos and testing).

- **stuck:**
	- Path: [src/skills/bundled/stuck.ts](src/skills/bundled/stuck.ts)
	- Purpose: Recovery skill that helps the agent ask clarifying questions and re-scope when it cannot progress.

- **updateConfig:**
	- Path: [src/skills/bundled/updateConfig.ts](src/skills/bundled/updateConfig.ts)
	- Purpose: Helpers for suggesting and applying configuration changes to project / tool settings.

- **claudeApi / claudeApiContent:**
	- Path: [src/skills/bundled/claudeApi.ts](src/skills/bundled/claudeApi.ts), [src/skills/bundled/claudeApiContent.ts](src/skills/bundled/claudeApiContent.ts)
	- Purpose: Skill scaffolding for building Claude-backed apps and API patterns; contains content and examples for developers integrating with Claude runtime.

- **claudeInChrome:**
	- Path: [src/skills/bundled/claudeInChrome.ts](src/skills/bundled/claudeInChrome.ts)
	- Purpose: Integration helper for auto-enabling the Claude-in-Chrome experience and building browser-based verification flows.

- **scheduleRemoteAgents / loop:**
	- Path: [src/skills/bundled/scheduleRemoteAgents.ts](src/skills/bundled/scheduleRemoteAgents.ts), [src/skills/bundled/loop.ts](src/skills/bundled/loop.ts)
	- Purpose: Cron-like and remote-triggered agent scheduling skills; used with agent triggers/remote features to spawn recurring or scheduled agents.

- **mcpSkillBuilders:**
	- Path: [src/skills/mcpSkillBuilders.ts](src/skills/mcpSkillBuilders.ts)
	- Purpose: Helpers to build MCP-backed skills and translate MCP resources into callable skill-like constructs.


---

If you want, I can expand any entry with exact function signatures and file line anchors, or produce a machine-readable JSON export of these entries.

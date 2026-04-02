Title: Study — Plugins & Skills (`src/plugins/`, `src/skills/`)

Purpose
- Describe how plugins and skills are discovered, loaded, and how they extend commands, UI, and tool behavior.

Goals
- Identify extension points, skill registration flows, and safety/permission integration points.

Files to read
- `src/plugins/` — plugin host and lifecycle.
- `src/skills/` — skill definitions and examples.
- `src/commands/` and `src/tools/SkillTool` — how skills expose commands and tools.

Quick summary
- Skills are packaged code/config that register commands, provide prompts/templates, and can opt into tools. Plugins host skills and manage lifecycle (install, enable, sandbox). Skill loading occurs at bootstrap time and may be lazy-loaded on-demand.

Deliverables
- Mapping of skill registration APIs and a short recipe for authoring a new skill.
- Security checklist for sandboxing and capability scoping.

Next steps
- Pull one example skill from `src/skills/` and list its manifest fields and registration calls.

Concrete code anchors & examples
- Key files:
	- `src/skills/loadSkillsDir.ts` — skill discovery, frontmatter parsing, and `createSkillCommand` (see `createSkillCommand` exported helper).
	- `src/skills/bundled/index.ts` — examples of built-in/bundled skills and how they're registered.
	- `src/tools/SkillTool/SkillTool.ts` — runtime bridge for executing skills (inline or forked).

 - Example: skill frontmatter parsing / command creation (from `createSkillCommand` in `loadSkillsDir.ts`):

```ts
const cmd = createSkillCommand({
	skillName: 'sample-skill',
	displayName: 'Sample Skill',
	description: 'A short description',
	markdownContent: '# prompt body',
	allowedTools: ['FileReadTool'],
	source: 'skills',
	baseDir: '/path/to/skill',
	loadedFrom: 'skills',
	executionContext: 'fork',
})
// registry.register(cmd)
```

 - Where to add a sample skill for tests:
	 - `src/skills/sample-skill/skill.md` with frontmatter `allowed-tools: ['FileReadTool']` and a small prompt body.

Tests to add
- Bootstrapping test: call `loadSkillsDir()` for a test directory containing `sample-skill` and assert the resulting command is present and `estimateSkillFrontmatterTokens()` returns >0.


Expanded design & code anchors
- Registration flow:
	- `loadSkillsDir()` scans `src/skills/` for skill manifests (frontmatter + metadata), validates schema, and registers each skill with the `SkillRegistry`.
	- `SkillRegistry.register(skillManifest)` maps `skillId` -> loader and records `allowedTools` and `hooks`.
	- At runtime, `SkillTool` looks up the skill and either executes inline or spawns a forked skill agent.
- Key files:
	- `src/skills/loadSkillsDir.ts` — discovery and validation.
	- `src/skills/registry.ts` — in-memory registry and lazy loader.
	- `src/tools/SkillTool/index.ts` — runtime bridge and `executeForkedSkill` implementation.
- Security & sandboxing:
	- Skills should run with a constrained `allowedTools` set; sandboxing can be enforced by spawning forked agents with limited permissions.
	- Signed manifests and checksum verification help ensure integrity of installed skills.
- Exercises:
	- Add a sample skill under `src/skills/sample-skill/skill.yaml` with `allowedTools: [FileReadTool]` and test registration during bootstrap.


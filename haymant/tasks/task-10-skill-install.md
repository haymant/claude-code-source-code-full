# Task 10 — Install/Manage Skills (SkillManager)

Brief
Install, update, and enable/disable skills; verify compatibility and wire skill hooks into QueryEngine.

SIT Test Case
`claude-code skill install code-review` fetches `code-review` skill, registers it, and QueryEngine uses it on subsequent queries.

```mermaid
sequenceDiagram
UI/CLI->>SkillManager: 1. request install
SkillManager->>ArtifactStore: 2. fetch skill package
SkillManager->>Memdir: 3. write skill files
SkillManager->>QueryEngine: 4. register skill hooks
UI/CLI->>UI/CLI: 5. acknowledge success
```

Call 1 — Request install
- Request specs: input: skill id, version, output: install plan.
- Module design: `UI/CLI` validates user intent and sends an install request to `SkillManager`.

Call 2 — Fetch skill package
- Request specs: input: package id, output: skill tarball.
- Module design: `SkillManager` downloads from `ArtifactStore` or remote repo with verification.

Call 3 — Write skill files
- Request specs: input: unpacked files, output: local skill folder in `memdir`.
- Module design: `Memdir` stores skill files; `SkillManager` ensures sandboxing and sets permissions.

Call 4 — Register skill hooks
- Request specs: input: skill manifest, output: runtime hooks registered.
- Module design: `QueryEngine` receives skill metadata and wires skill handlers into the prompt pipeline.

Call 5 — Acknowledge success
- Request specs: input: install summary, output: CLI message and updated registry.
- Module design: `UI/CLI` prints status and `ToolRegistry` may expose new tools provided by the skill.

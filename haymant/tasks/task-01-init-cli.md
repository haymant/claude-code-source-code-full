# Task 01 — Initialize CLI Project

Brief
Create and validate a new Claude Code CLI project workspace: config, memdir, default skills, and tool registry bootstrap.

SIT Test Case
Run `claude-code init --path=./myproj`; verify `memdir/` created, default `skills/` installed, `tool-registry.json` created, and QueryEngine responds to `help`.

```mermaid
sequenceDiagram
UI/CLI->>QueryEngine: 1. parse/init command
QueryEngine->>ToolRegistry: 2. load bootstrap tools
ToolRegistry->>Memdir: 3. create memdir entries
QueryEngine->>SkillManager: 4. install default skills
UI/CLI->>UI/CLI: 5. report success
```

Call 1 — Parse/init command
- Request specs: input: CLI args (`--path`), output: validated config object.
- Module design: `UI/CLI` parses args, normalizes paths, and builds an InitRequest passed to `QueryEngine` for orchestration.

Call 2 — Load bootstrap tools
- Request specs: input: InitRequest, output: list of Tool descriptors.
- Module design: `QueryEngine` asks `ToolRegistry` to ensure core tools (AgentTool, ArtifactStore connectors) are present; `ToolRegistry` returns metadata.

Call 3 — Create memdir entries
- Request specs: input: memdir path, output: created directories and default files.
- Module design: `ToolRegistry` and `Memdir` coordinate: `ToolRegistry` supplies required entries; `Memdir` performs I/O and atomic creation.

Call 4 — Install default skills
- Request specs: input: skill list, output: installed skill manifests.
- Module design: `QueryEngine` triggers `SkillManager` which fetches, verifies, and writes skill metadata into `memdir`.

Call 5 — Report success
- Request specs: input: summary, output: CLI success message and exit code.
- Module design: `UI/CLI` renders a concise progress report and persists final state to `ArtifactStore`.

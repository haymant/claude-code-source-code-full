# Task 08 — Memory Snapshot / Restore (Memdir)

Brief
Create versioned snapshots of memdir state and support restore and diff operations for reproducible contexts.

SIT Test Case
`claude-code mem snapshot` creates `mem-snap-<ts>.zip`; `claude-code mem restore --snap mem-snap-...` restores and `claude-code mem diff` shows delta.

```mermaid
sequenceDiagram
UI/CLI->>Memdir: 1. create snapshot
Memdir->>ArtifactStore: 2. upload snapshot
UI/CLI->>QueryEngine: 3. notify restore options
QueryEngine->>Memdir: 4. restore snapshot
Memdir->>UI/CLI: 5. report restore result
```

Call 1 — Create snapshot
- Request specs: input: memdir path and options, output: compressed snapshot.
- Module design: `UI/CLI` asks `Memdir` to compress and checksum current state.

Call 2 — Upload snapshot
- Request specs: input: snapshot binary, output: remote URI.
- Module design: `Memdir` pushes snapshot to `ArtifactStore` and retrieves URL.

Call 3 — Notify restore options
- Request specs: input: snapshot metadata, output: candidate restore list.
- Module design: `QueryEngine` surfaces options and dependencies (skills, tools).

Call 4 — Restore snapshot
- Request specs: input: snapshot URI, output: success/failure and changed files list.
- Module design: `Memdir` safely unpacks into a sandbox, verifies checksums, and signals `ToolRegistry` and `SkillManager` to reload state.

Call 5 — Report restore result
- Request specs: input: result meta, output: CLI summary and exit code.
- Module design: `UI/CLI` displays diffs and pushes a restoration artifact to `ArtifactStore`.

# Task 15 — Graceful Shutdown & Cleanup

Brief
Gracefully stop agents, close bridges, flush artifacts, and optionally snapshot memdir before shutdown.

SIT Test Case
`claude-code shutdown --snapshot` terminates agents, closes connections, uploads snapshot, and returns exit 0.

```mermaid
sequenceDiagram
UI/CLI->>Coordinator: 1. request graceful shutdown
Coordinator->>AgentTool: 2. instruct agents to stop
Coordinator->>Bridge: 3. close bridge connections
Coordinator->>Memdir: 4. snapshot state (optional)
Coordinator->>ArtifactStore: 5. flush logs
UI/CLI->>UI/CLI: 6. display summary
```

Call 1 — Request graceful shutdown
- Request specs: input: flags (snapshot, force), output: shutdown plan.
- Module design: `UI/CLI` sends controlled shutdown request to `Coordinator`.

Call 2 — Instruct agents to stop
- Request specs: input: agent list, output: stopped status per agent.
- Module design: `Coordinator` issues stop events to `AgentTool`, waits for clean termination or escalates.

Call 3 — Close bridge connections
- Request specs: input: bridge handles, output: closed status.
- Module design: `Coordinator` tells `Bridge` to drain and close connections, publishing outstanding callbacks to `ArtifactStore`.

Call 4 — Snapshot state
- Request specs: input: memdir path, output: snapshot artifact.
- Module design: `Memdir` creates snapshot and returns URI; this can be optional per flag.

Call 5 — Flush logs
- Request specs: input: buffered logs, output: persisted logs.
- Module design: `Coordinator` ensures `ArtifactStore` has final logs, metrics, and a shutdown artifact; `UI/CLI` shows final summary.

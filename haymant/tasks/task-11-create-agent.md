# Task 11 — Spawn Autonomous Agent

Brief
Create a named autonomous agent with policies, tools, and lifecycle hooks managed by Coordinator and AgentTool.

SIT Test Case
`claude-code agent create --name assistant-x --policy restricted` creates agent; `claude-code agent run assistant-x --goal "triage PRs"` starts it and writes logs to `ArtifactStore`.

```mermaid
sequenceDiagram
UI/CLI->>Coordinator: 1. create agent spec
Coordinator->>ToolRegistry: 2. reserve tools
Coordinator->>AgentTool: 3. spawn agent
AgentTool->>ArtifactStore: 4. stream logs
UI/CLI->>UI/CLI: 5. present agent id
```

Call 1 — Create agent spec
- Request specs: input: name, policy, output: AgentSpec.
- Module design: `UI/CLI` builds AgentSpec validated by `QueryEngine` and stored to `Memdir`.

Call 2 — Reserve tools
- Request specs: input: AgentSpec, output: allocated tool handles.
- Module design: `Coordinator` ensures the agent has exclusive or scoped access to necessary tools via `ToolRegistry`.

Call 3 — Spawn agent
- Request specs: input: AgentSpec + tools, output: running agent handle.
- Module design: `Coordinator` instructs `AgentTool` to start a process or sandbox and register callbacks.

Call 4 — Stream logs
- Request specs: input: log events, output: persistent artifact and live stream.
- Module design: `AgentTool` writes logs to `ArtifactStore` and forwards events to `QueryEngine`.

Call 5 — Present agent id
- Request specs: input: agent handle, output: CLI summary.
- Module design: `UI/CLI` shows agent endpoint, status, and how to interact or terminate via `Coordinator`.

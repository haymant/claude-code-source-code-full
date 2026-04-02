# Task 06 — Create Multi-step Plan (Coordinator)

Brief
Use Coordinator to generate, schedule, and run multi-step plans across agents and tools with progress tracking.

SIT Test Case
`claude-code plan --goal "refactor module X"` yields a 3-step plan executed automatically, with artifacts for each step in `ArtifactStore`.

```mermaid
sequenceDiagram
UI/CLI->>QueryEngine: 1. submit goal
QueryEngine->>Coordinator: 2. request plan
Coordinator->>AgentTool: 3. assign subtask
AgentTool->>ArtifactStore: 4. persist step result
Coordinator->>UI/CLI: 5. update progress
```

Call 1 — Submit goal
- Request specs: input: goal text and constraints, output: PlanRequest.
- Module design: `UI/CLI` packages the goal and passes to `QueryEngine`.

Call 2 — Request plan
- Request specs: input: goal, output: ordered plan with dependencies.
- Module design: `QueryEngine` delegates to `Coordinator` which uses skills and QueryEngine reasoning to synthesize a plan graph.

Call 3 — Assign subtask
- Request specs: input: plan node, output: assignment to AgentTool/skill.
- Module design: `Coordinator` picks agent(s), reserves tools via `ToolRegistry`, and invokes `AgentTool`.

Call 4 — Persist step result
- Request specs: input: step artifacts, output: stored artifact references.
- Module design: `AgentTool` writes outputs to `ArtifactStore`, which returns canonical URIs.

Call 5 — Update progress
- Request specs: input: status events, output: CLI progress stream.
- Module design: `Coordinator` aggregates events and pushes to `UI/CLI` for real-time updates.

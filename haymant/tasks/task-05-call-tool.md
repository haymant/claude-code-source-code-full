# Task 05 — Execute a Tool Action (AgentTool)

Brief
Invoke a specific tool (e.g., `AgentTool.run`) to perform an atomic action such as `open-file` or `apply-patch`.

SIT Test Case
`claude-code tool run AgentTool open-file --path src/main.tsx` opens file in bridge and returns status.

```mermaid
sequenceDiagram
UI/CLI->>QueryEngine: 1. create tool action request
QueryEngine->>ToolRegistry: 2. resolve tool instance
QueryEngine->>AgentTool: 3. call action
AgentTool->>Bridge: 4. open file in IDE
Bridge->>UI/CLI: 5. acknowledge action
```

Call 1 — Create tool action request
- Request specs: input: CLI args and context, output: ToolActionRequest.
- Module design: `UI/CLI` validates schema and forwards to `QueryEngine`.

Call 2 — Resolve tool instance
- Request specs: input: tool name, output: tool handle or remote endpoint.
- Module design: `ToolRegistry` provides an instantiated client or spawn info for `AgentTool`.

Call 3 — Call action
- Request specs: input: action + params, output: action result or event stream.
- Module design: `QueryEngine` mediates and enforces sandboxing, invoking `AgentTool` with necessary permissions.

Call 4 — Open file in IDE
- Request specs: input: path, output: success/failure.
- Module design: `AgentTool` sends an open-file command to `Bridge`, which executes it in the connected IDE.

Call 5 — Acknowledge action
- Request specs: input: final state, output: CLI message and exit code.
- Module design: `Bridge` returns status to `QueryEngine`, which logs artifact to `ArtifactStore`.

# Task 03 — Run Natural-Language Query

Brief
Submit a freeform query to QueryEngine and stream the answer back to the UI with tool plugin activation.

SIT Test Case
`claude-code ask "Summarize repo"` returns a streaming summary, and when asked to open a file triggers `AgentTool` to show file.

```mermaid
sequenceDiagram
UI/CLI->>QueryEngine: 1. submit query
QueryEngine->>SkillManager: 2. select skills/plugins
QueryEngine->>ToolRegistry: 3. resolve tools
QueryEngine->>AgentTool: 4. run agent planning
AgentTool->>UI/CLI: 5. stream partial responses
```

Call 1 — Submit query
- Request specs: input: text, context, output: QueryRequest.
- Module design: `UI/CLI` packages input, context from `Memdir` and passes to `QueryEngine`.

Call 2 — Select skills/plugins
- Request specs: input: QueryRequest, output: ordered skill list.
- Module design: `QueryEngine` consults `SkillManager`'s metadata to pick relevant skills for the prompt.

Call 3 — Resolve tools
- Request specs: input: skills, output: tool descriptors.
- Module design: `ToolRegistry` returns capabilities (AgentTool, ArtifactStore) used to satisfy sub-requests.

Call 4 — Run agent planning
- Request specs: input: resolved tools and prompt, output: planned actions and partial outputs.
- Module design: `AgentTool` executes an internal plan, invoking tools through `ToolRegistry`, and reports events to `QueryEngine`.

Call 5 — Stream partial responses
- Request specs: input: partial tokens/events, output: streamed updates.
- Module design: `QueryEngine` forwards tokens to `UI/CLI` for progressive rendering and logging to `ArtifactStore`.

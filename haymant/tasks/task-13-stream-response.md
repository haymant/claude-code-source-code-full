# Task 13 — Stream LLM Response

Brief
Stream partial LLM output to CLI/IDE and persist final transcript and tokens for replay.

SIT Test Case
`claude-code ask "explain X"` streams partial tokens; final transcript saved as artifact, and token metrics logged.

```mermaid
sequenceDiagram
UI/CLI->>QueryEngine: 1. open streaming session
QueryEngine->>SkillManager: 2. apply pre/post-processing hooks
QueryEngine->>ArtifactStore: 3. stream tokens for persistence
QueryEngine->>UI/CLI: 4. send tokens to UI
```

Call 1 — Open streaming session
- Request specs: input: prompt + options, output: stream handle.
- Module design: `UI/CLI` opens a websocket/stream to `QueryEngine` with session metadata.

Call 2 — Apply hooks
- Request specs: input: prompt, output: augmented prompt and filters.
- Module design: `QueryEngine` invokes `SkillManager` to add or filter tokens (e.g., redaction).

Call 3 — Stream tokens for persistence
- Request specs: input: token chunk, output: appended artifact chunk.
- Module design: `QueryEngine` writes chunks to `ArtifactStore` progressively for durability.

Call 4 — Send tokens to UI
- Request specs: input: token events, output: rendered text and progress markers.
- Module design: `QueryEngine` pushes events to `UI/CLI` and `Bridge` for IDE rendering.

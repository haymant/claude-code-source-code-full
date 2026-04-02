# Task 09 — Store and Retrieve Artifacts

Brief
Upload artifacts (patches, responses, models) to ArtifactStore and fetch with backrefs for reproducibility.

SIT Test Case
Upload a patch and ensure `artifact://` URI is resolvable by `claude-code fetch artifact://...` returning identical content.

```mermaid
sequenceDiagram
UI/CLI->>ArtifactStore: 1. upload artifact
ArtifactStore->>QueryEngine: 2. index metadata
QueryEngine->>ToolRegistry: 3. announce artifact
UI/CLI->>ArtifactStore: 4. fetch artifact
```

Call 1 — Upload artifact
- Request specs: input: binary/text payload + metadata, output: canonical URI and checksum.
- Module design: `UI/CLI` posts artifact to `ArtifactStore` via authenticated API (MCP/Bridge as needed).

Call 2 — Index metadata
- Request specs: input: URI+meta, output: searchable index entry.
- Module design: `ArtifactStore` updates index and notifies `QueryEngine` for caching.

Call 3 — Announce artifact
- Request specs: input: artifact event, output: registry hooks triggered.
- Module design: `QueryEngine` sends events to `ToolRegistry` and `Coordinator` to allow later automation.

Call 4 — Fetch artifact
- Request specs: input: artifact URI, output: content stream.
- Module design: `UI/CLI` requests content from `ArtifactStore` with integrity verification and optional caching.

# Task 14 — MCP Provision & Integration

Brief
Provision resources and register CLI instance with MCP; verify authorization, quotas, and webhook endpoints.

SIT Test Case
`claude-code mcp provision --name dev-instance` registers instance, returns credentials and webhook URL; watch webhooks via Bridge.

```mermaid
sequenceDiagram
UI/CLI->>MCP: 1. provision instance
MCP->>QueryEngine: 2. return credentials & webhooks
QueryEngine->>Bridge: 3. register webhook
Bridge->>UI/CLI: 4. confirm webhook active
MCP->>ArtifactStore: 5. record provision artifact
```

Call 1 — Provision instance
- Request specs: input: instance metadata, output: provision job id.
- Module design: `UI/CLI` calls `MCP` through `QueryEngine` with desired resources.

Call 2 — Return credentials & webhooks
- Request specs: input: job id, output: credentials + callback URLs.
- Module design: `MCP` returns secrets; `QueryEngine` ensures secrets are stored in `Memdir`.

Call 3 — Register webhook
- Request specs: input: webhook URL, output: registration confirmation.
- Module design: `QueryEngine` instructs `Bridge` or public endpoint to accept webhooks and forward to local handlers.

Call 4 — Confirm webhook active
- Request specs: input: probe, output: success/failure.
- Module design: `Bridge` probes webhook and reports to `UI/CLI`.

Call 5 — Record provision artifact
- Request specs: input: full provision metadata, output: artifact URI.
- Module design: `MCP`/`ArtifactStore` store provisioning snapshot for auditability.

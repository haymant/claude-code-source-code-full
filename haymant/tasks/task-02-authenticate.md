# Task 02 — Authenticate with MCP

Brief
Authenticate CLI to MCP (service) and persist credentials in `memdir` with retry and token refresh.

SIT Test Case
Run `claude-code auth --mcp` and confirm `memdir/creds.json` has valid token and `Bridge` receives authenticated handshake.

```mermaid
sequenceDiagram
UI/CLI->>MCP: 1. start auth flow
MCP->>UI/CLI: 2. return auth URL/token
UI/CLI->>Bridge: 3. open URL in IDE bridge
Bridge->>MCP: 4. complete callback
MCP->>Memdir: 5. store token
```

Call 1 — Start auth flow
- Request specs: input: user request, output: auth challenge object.
- Module design: `UI/CLI` collects flags and calls `MCP` client via `QueryEngine` wrapper to start OAuth.

Call 2 — Return auth URL/token
- Request specs: input: challenge, output: URL or device code.
- Module design: `MCP` responds with ephemeral challenge; `QueryEngine` passes to `UI/CLI`.

Call 3 — Open URL in IDE bridge
- Request specs: input: URL, output: success callback.
- Module design: `Bridge` opens a browser or IDE window and monitors for the callback; integrates with `UI/CLI`.

Call 4 — Complete callback
- Request specs: input: callback data, output: access token.
- Module design: `Bridge` relays callback to `QueryEngine`, which finalizes token exchange with `MCP`.

Call 5 — Store token
- Request specs: input: token object, output: persisted creds.
- Module design: `Memdir` encrypts and stores credentials; `SkillManager` and `ToolRegistry` read creds as needed.

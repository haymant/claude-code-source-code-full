# Task 07 — Connect to IDE Bridge

Brief
Establish and validate a bi-directional Bridge connection between CLI and IDE for file ops and callbacks.

SIT Test Case
Run `claude-code bridge connect --port 12345`; verify PID, handshake, and ability to open a file from CLI.

```mermaid
sequenceDiagram
UI/CLI->>Bridge: 1. start bridge client
Bridge->>Bridge: 2. perform handshake
Bridge->>QueryEngine: 3. register callbacks
UI/CLI->>Bridge: 4. request open-file
Bridge->>IDE: 5. perform IDE action
```

Call 1 — Start bridge client
- Request specs: input: connection options, output: client handle.
- Module design: `UI/CLI` spawns `Bridge` with configured port and TLS options.

Call 2 — Perform handshake
- Request specs: input: client handle, output: verified connection metadata.
- Module design: `Bridge` exchanges version, auth tokens (from `Memdir`) and establishes message routing.

Call 3 — Register callbacks
- Request specs: input: callback specs, output: callback IDs registered.
- Module design: `Bridge` registers route handlers and informs `QueryEngine` of available IDE capabilities.

Call 4 — Request open-file
- Request specs: input: path, output: ack.
- Module design: `UI/CLI` sends a Bridge request via `QueryEngine` to demonstrate the live connection.

Call 5 — Perform IDE action
- Request specs: input: open-file command, output: IDE success/failure.
- Module design: `Bridge` converts the command to IDE API calls and returns structured response to `QueryEngine`.

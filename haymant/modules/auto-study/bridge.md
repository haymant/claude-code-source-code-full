Title: Study — Bridge (`src/bridge/`)

Purpose
- Learn how remote sessions, jwt/worksecret tokens, and transports are implemented.

Goals
- Summarize bridge lifecycle: session creation, messaging, ingress/egress, auth.
- Identify APIs used by `AgentTool` for remote handoff.

Files to read
- `src/bridge/bridgeMain.ts`, `src/bridge/bridgeMessaging.ts`, `src/bridge/jwtUtils.ts`, `src/bridge/replBridgeTransport.ts`.

Deliverables
- 1-paragraph design summary, Mermaid sequence for remote handoff, list of security checks.

Next steps
- Inspect bridge session code and note integration points used by `Coordinator` and `AgentTool`.

Concrete code anchors & examples
- Key function signatures to inspect:
	- `export function handleIngressMessage(data: string, recentPostedUUIDs: BoundedUUIDSet, recentInboundUUIDs: BoundedUUIDSet, onInboundMessage?: (msg: SDKMessage) => void, onPermissionResponse?: (response: SDKControlResponse) => void, onControlRequest?: (request: SDKControlRequest) => void): void` — parse and route inbound WS messages (`src/bridge/bridgeMessaging.ts`).
	- `export function createTokenRefreshScheduler({ getAccessToken, onRefresh, label, refreshBufferMs? }): { schedule, scheduleFromExpiresIn, cancel, cancelAll }` — schedule proactive token refreshes (`src/bridge/jwtUtils.ts`).

 - Example: schedule a token refresh for a session (usage):

 ```ts
 const scheduler = createTokenRefreshScheduler({ getAccessToken, onRefresh, label: 'bridge' })
 // Immediately schedule using a received JWT
 scheduler.schedule(sessionId, sessionJwt)
 // Or schedule from explicit TTL
 scheduler.scheduleFromExpiresIn(sessionId, 3600) // refresh in ~1h
 ```

 - Where to look:
	 - [src/bridge/bridgeMessaging.ts](src/bridge/bridgeMessaging.ts) — ingress parsing and control_request handling
	 - [src/bridge/jwtUtils.ts](src/bridge/jwtUtils.ts) — token refresh scheduler and JWT helpers
	 - [src/bridge/replBridgeTransport.ts](src/bridge/replBridgeTransport.ts) — transport adapter

Expanded design & code anchors
- Responsibilities: session lifecycle, token issuance (`WorkSecret`), ingress endpoints (`/attach-memory`, `/finalize`), websocket or long-poll transport adaptation, and audit logging.
- Key files to inspect and why:
	- `src/bridge/bridgeMain.ts`: session bootstrap, listeners, and session registry.
	- `src/bridge/bridgeMessaging.ts`: message routing, callbacks for handoff finalize.
	- `src/bridge/jwtUtils.ts`: WorkSecret creation and refresh helpers — enforce short TTLs.
	- `src/bridge/replBridgeTransport.ts`: example transport used by remote REPL-like agents.
- Implementation notes:
	- Validate `memoryAttachmentId` and `ArtifactMeta` checksums on attach; reject mismatches with 400.
	- Issue `WorkSecret` scoped to a single plan/session and record `HandoffRecord` immediately when attachments are accepted.
	- Provide signed upload URLs for large artifacts via artifact store integration (`src/services/mcp/*`).
- Handoff checklist (practical):
	- Add unit tests that simulate `POST /attach-memory` and ensure authentication and schema validation run.
	- Add integration test with `mcp-server` stub to simulate a remote agent fetch/finalize sequence.


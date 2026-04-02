Purpose

- Goal: Describe how agents hand off work (local and remote/cloud), the data contracts used for memory and artifact passing, coordination patterns, and implementation guidance for robust, secure multi-agent coordination.
- Audience: Engineers implementing or extending `AgentTool`, `bridge`, `coordinator`, `mcp-server`, and `memdir` integrations.

Actors & Concepts

- Local Agent: an agent running in the same process or host, using local worktree/memdir.
- Remote Agent: an agent running in cloud or remote environment, reached via `bridge` and/or `mcp`.
- Coordinator: broker that orchestrates multi-agent workflows, retries, reconciliation.
- Bridge: transport/session manager that establishes remote sessions (see [src/bridge/bridgeMain.ts](src/bridge/bridgeMain.ts)).
- MCP: remote tool execution/exposure protocol (see `/mcp-server/` and [src/services/mcp/](src/services/mcp/)).
- Memdir: canonical persistent memory/artifact store used to persist "memory" entries and artifacts across handoffs.

High-level design summary

- Local handoffs are fast handoffs of ephemeral context or memdir references.
- Remote handoffs establish a short-lived authenticated session (WorkSecret/JWT), optionally attach a serialized MemoryBundle and artifact metadata, and then stream artifacts or provide lazy-fetch endpoints.
- Coordinator mediates handoffs for multi-agent flows: it brokerages session creation, artifact registration, and finalization with idempotency and retries.
- Security: each handoff is authenticated by session tokens and audited; classifier hooks run before/during handoff to enforce safety (see [src/tools/AgentTool/agentToolUtils.ts](src/tools/AgentTool/agentToolUtils.ts)).

Data models (canonical)

- WorkSecret
	- Purpose: short-lived session token & connection metadata issued by bridge/orchestrator.
	- Fields: `{ sessionId: string, ingressUrl: string, sessionJwt: string, expiresAt: string, meta?: {...} }`
	- Usage: bind remote agent to specific session and authorization scope (see [src/bridge/types.ts](src/bridge/types.ts)).
- SessionHandle
	- Purpose: local reference to an active session (local or remote).
	- Fields: `{ id: string, mode: 'local'|'remote', owner: string, createdAt: string }`
- MemoryBundle
	- Purpose: canonical serialization of persistent agent memory to transfer.
	- Fields:
		- `id`: uuid
		- `entries`: [{ key, type, value (opaque or url), checksum, size, producer, createdAt }]
		- `meta`: { producerAgent, provenance: { originSessionId }, ttlSeconds, acl }
		- `checksum`: sha256 over entries metadata
	- Transport: small bundles inline; large entries stored in artifact store and referenced by URL.
- ArtifactMeta
	- Purpose: describe binary or file artifacts (worktree files, logs, models)
	- Fields: `{ id, filename, mime, size, checksum, url?, archived: boolean, acl, producer }`
- HandoffRecord
	- Purpose: immutable audit entry for each handoff event
	- Fields: `{ id, fromSession, toSession, time, memoryBundleId?, artifacts: [artifactIds], decision: 'auto'|'manual', classifierResult }`

Sequence flows

- Local handoff (fast path)
	1. Agent A completes work; calls local `AgentTool.handoffToLocal(sessionId, memoryRefs, artifactRefs)`.
	2. Coordinator records `HandoffRecord`, classifies memory (safety), and writes memdir entries (if persistent).
	3. Agent B reads memdir entries and rehydrates MemoryBundle by id.
	4. Agent B continues work.

	ASCII:
	Agent A --> Coordinator: request handoff (memoryRefs)
	Coordinator --> memdir: persist entries
	Coordinator --> Agent B: notify (memoryBundleId)
	Agent B --> memdir: fetch bundle

- Remote handoff (bridge + MCP)
	1. Agent A requests remote execution via AgentTool. Coordinator negotiates with Bridge to spin a remote session: `POST /bridge/start-session` -> returns `WorkSecret`.
	2. Coordinator packages MemoryBundle (or metadata) and calls `POST {ingressUrl}/attach-memory` with `Authorization: Bearer {sessionJwt}`.
	3. Bridge responds with `memoryAttachmentId`. For large artifacts, Coordinator registers artifacts at artifact store and sends `ArtifactMeta` references.
	4. Bridge provisions remote environment and notifies remote agent.
	5. Remote Agent connects and fetches `MemoryBundle` or lazily downloads artifacts using authenticated URLs.
	6. Remote Agent completes work and calls `POST {ingressUrl}/finalize` with results, optionally streaming produced artifacts back.
	7. Coordinator reconciles: updates `HandoffRecord`, verifies checksums, triggers notifications.

	ASCII:
	Agent A -> Coordinator: request remote handoff
	Coordinator -> Bridge: start-session => WorkSecret
	Coordinator -> Bridge/ingress: attach-memory (Authorization: Jwt)
	Bridge -> Remote Agent: session ready
	Remote Agent -> Bridge: fetch-memory / fetch-artifacts
	Remote Agent -> Bridge: finalize (results/artifacts)
	Bridge -> Coordinator: completion notification

API Contracts (recommended)

- Auth
	- All bridge/ingress endpoints require `Authorization: Bearer {sessionJwt}`.
	- Tokens are short-lived; token refresh scheduler exists on client side (see [src/bridge/jwtUtils.ts](src/bridge/jwtUtils.ts)).
- Endpoints (ingress on bridge)
	- POST /start-session
		- Request: `{ requestorSessionId, requestedMode: 'remote'|'worktree', constraints?: {...} }`
		- Response: `{ workSecret: WorkSecret }`
	- POST /attach-memory
		- Headers: `Authorization: Bearer {sessionJwt}`
		- Request: `{ memoryBundle: MemoryBundle | metadataOnly, attachOptions?: { allowLazyFetch: boolean } }`
		- Response: `{ memoryAttachmentId, acceptedArtifacts: [artifactIds], warnings?: [] }`
	- POST /register-artifact
		- Request: multipart/form-data or JSON with `ArtifactMeta`; for large artifacts returns upload URL (signed).
		- Response: `{ artifactId, uploadUrl? }`
	- GET /memory/{memoryAttachmentId}
		- Auth required; returns MemoryBundle or redirect to artifact URLs.
	- POST /finalize
		- Request: `{ resultMeta, producedArtifacts: [ArtifactMeta], exitCode, logsUrl? }`
		- Response: `{ status: 'ok'|'error', reconciliationId }`
- MCP tool invocation
	- Tools exposed via MCP should accept artifact references (ids or signed URLs) and a `context` object with `sessionId` and `memoryBundleId`.
	- Use idempotent MCP operations where possible.

Artifact transfer strategies

- Inline small artifacts (< 1MB) in `MemoryBundle`.
- Large files: upload to artifact store with `ArtifactMeta` and return signed download URLs to remote agent.
- Lazy fetch: send metadata only, allow remote agent to pull artifacts on-demand to save bandwidth.
- Dedup: artifact `checksum` used to dedupe storage and avoid reupload on repeated handoffs.

Coordinator responsibilities (what the coordinator must do)

- Broker session creation and destruction; manage `WorkSecret` lifecycle and token refresh.
- Persist `HandoffRecord` and coordinate memdir writes and artifact registrations.
- Enforce ACLs on `MemoryBundle` and artifact access.
- Handle retries, idempotency, and reconciliation on duplicate or partial deliveries.
- Emit audit trail and classifier results.

Safety & Security

- Run classifier at candidate handoff points (`classifyHandoffIfNeeded`) to detect PII, secrets, or policy violations (see [src/tools/AgentTool/agentToolUtils.ts](src/tools/AgentTool/agentToolUtils.ts)).
- Enforce redaction and TTLs:
	- Sensitive memory entries must be redacted or require manual approval before remote handoff.
	- Default TTL for memory handed to remote sessions (e.g., 24 hours).
- ACLs & scoping:
	- `MemoryBundle.meta.acl` enumerates allowed agent IDs / roles.
	- `WorkSecret` ties to a single session and scope — never reuse across unrelated sessions.
- Audit & immutable records:
	- Write `HandoffRecord` for each handoff with checksums and classifier verdicts.
	- Store immutable logs for forensic review.

Idempotency & Reconciliation

- Use `HandoffRecord.id` and artifact `checksums` for idempotent operations.
- When session is retried, the coordinator should check existing `memoryAttachmentId` and artifact ids to avoid duplicate uploads.
- Incomplete uploads: store partial state with `status: 'partial'` and allow resume.

Testing & Verification

- Unit tests:
	- Serialize/deserialize `MemoryBundle`, validate checksums.
	- Token expiry handling (refresh scheduler).
- Integration tests:
	- Local bridge stub + `mcp-server` to simulate remote agent attaching, fetching memory, and finalizing.
	- Fault injection: token expiry, network disconnect, duplicate messages.
- Acceptance tests:
	- Full end-to-end with remote session creation, artifact upload/download, and reconciliation.

Implementation checklist (practical next steps)

- [ ] Map exact types to existing code (WorkSecret, SessionHandle) — review [src/bridge/types.ts](src/bridge/types.ts).
- [ ] Implement MemoryBundle schema and helper serializers in `src/memdir/` or `src/utils/`.
- [ ] Extend bridge ingress with `/attach-memory`, `/register-artifact`, `/finalize` routes (or reuse existing equivalents in [src/bridge/bridgeMessaging.ts](src/bridge/bridgeMessaging.ts)).
- [ ] Add artifact registration & signed upload URLs in artifact store (mcp-server side).
- [ ] Add coordinator logic to broker handoff, persist `HandoffRecord`, and run classifier hooks.
- [ ] Write integration tests using `/mcp-server/` and bridge stub.
- [ ] Update documentation pages and add examples.

Performance & bandwidth optimizations

- Use checksums and deduplication to avoid re-sending artifacts.
- Default to metadata-only handoffs with lazy fetch for large artifacts.
- Optionally stream artifacts via chunked uploads or via a pre-signed transfer channel.

Examples (JSON snippets)

- MemoryBundle (example)
	- `{ "id":"uuid", "entries":[{"key":"session.notes","type":"text","value":"Base64 or URL","checksum":"sha256..."}], "meta":{"producerAgent":"agent-A","ttlSeconds":86400,"acl":["agent-B"]}, "checksum":"sha256..." }`

- attach-memory request (example)
	- `POST {ingressUrl}/attach-memory`
	- Body:
		- `{ "memoryBundle": { ... } , "attachOptions": { "allowLazyFetch": true } }`
	- Headers: `Authorization: Bearer {sessionJwt}`

References (code pointers)
- Bridge orchestration: [src/bridge/bridgeMain.ts](src/bridge/bridgeMain.ts)
- Bridge messaging & transports: [src/bridge/bridgeMessaging.ts](src/bridge/bridgeMessaging.ts)
- Agent tool lifecycle & handoff utils: [src/tools/AgentTool/AgentTool.tsx](src/tools/AgentTool/AgentTool.tsx), [src/tools/AgentTool/agentToolUtils.ts](src/tools/AgentTool/agentToolUtils.ts)
- Coordinator patterns: [src/coordinator/](src/coordinator/)
- MCP server and client: [/mcp-server/], [src/services/mcp/](src/services/mcp/)
- JWT helpers & refresh: [src/bridge/jwtUtils.ts](src/bridge/jwtUtils.ts)
- Bridge docs: [docs/bridge.md](docs/bridge.md)
- Memdir usage: references in [Skill.md](Skill.md) and `src/memdir` (if present)

Appendix: common patterns & decisions

- Use `WorkSecret` + short-lived JWTs to authenticate remote sessions (prevents long-lived credential leakage).
- Memdir is the canonical source-of-truth for persistent memory — prefer referencing memdir entries rather than copying raw files when possible.
- Use artifact metadata + signed URLs for large binaries; prefer lazy fetch by default to save bandwidth.
- Add classifier gates before auto-handoff; require manual approval for high-risk bundles.

---
This document was generated to guide implementation; see the `haymant/schemas/` and `haymant/test/` folders for companion artifacts.

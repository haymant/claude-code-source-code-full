Title: Study — Memdir (`src/memdir/`)

Purpose
- Understand memory and artifact persistence: formats, snapshots, and rehydration.

Goals
- Document MemoryBundle format, file layout, APIs to read/write snapshots, and TTL policies.

Files to read
- `src/memdir/memdir.ts`, `src/memdir/paths.ts`, `src/memdir/memoryScan.ts`, `haymant/schemas/*.json`.

Deliverables
- Storage layout diagram, attachment/ArtifactMeta lifecycle, sample serialization code.

Next steps
- Trace snapshot creation used by `EnterPlanModeTool` and `ExitPlanModeV2Tool`.

Concrete code anchors & examples
- Key functions and locations:
	- `ensureMemoryDirExists(memoryDir: string): Promise<void>` — creates memdir directories and is idempotent (`src/memdir/memdir.ts`).
	- `buildMemoryPrompt(params: { displayName: string, memoryDir: string, extraGuidelines?: string[] }): string` — builds the MEMORY.md prompt with truncation and analytics hooks (`src/memdir/memdir.ts`).
	- Path helpers in `src/memdir/paths.ts` (search for `getAutoMemPath`, `getMemoryPathForSession`).

Examples

 - Truncate and build prompt (usage):

 ```ts
 const prompt = buildMemoryPrompt({ displayName: 'auto memory', memoryDir: getAutoMemPath() })
 // pass prompt into system prompt section for agents
 ```

 - Ensure directory exists before writing a snapshot:

 ```ts
 await ensureMemoryDirExists(memdirPath)
 // write bundle JSON to `${memdirPath}/bundles/${bundleId}.json`
 ```

Tests to add
- Roundtrip: write a `MemoryBundle` file and read back, assert checksum equality.
- TTL: create an entry with a short TTL and assert `memoryScan`/`cleanupExpired` removes it.

Expanded design & code anchors
- Storage layout:
	- `memdir/collections/{sessionId}/entries/` — serialized `MemoryBundle` entries.
	- `memdir/artifacts/{artifactId}` — binary files with `ArtifactMeta` sidecar JSON.
- Key files:
	- `src/memdir/memdir.ts` — public API: `writeBundle`, `readBundle`, `listBundles`, `cleanupExpired`.
	- `src/memdir/paths.ts` — canonical path helpers for session-scoped snapshots.
	- `src/memdir/memoryScan.ts` — garbage collection and TTL enforcement.
- Implementation notes:
	- Use checksums (sha256) for dedup and verify on rehydration.
	- Store `ArtifactMeta` alongside files; provide signed URLs via artifact store for remote handoffs.
	- Provide `snapshotDiff` helpers to create minimal attachments (file excerpt + context lines).
- Tests:
	- Roundtrip test: write a `MemoryBundle`, read it back, and assert checksum equality.
	- TTL test: write with short TTL and ensure `cleanupExpired` removes data.


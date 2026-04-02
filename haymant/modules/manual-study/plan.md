Title: /plan — behavior, lifecycle, and data contracts

Purpose
- Explain exactly what the app does when a user issues the `/plan prompts` command: phases, which agents run, what artifacts are produced (snapshots, PlanBundle), approval gating, and how handoffs to sub-agents/tools occur.

User intent
- The user types `/plan prompts` to request the system produce a structured plan of changes or actions (for example: refactor, add tests, create CI config). The system should:
  1. Explore the codebase to gather context.
  2. Synthesize a step-by-step plan (PlanBundle) with attachments.
  3. Persist a draft plan and optionally request approvals.
  4. If requested/approved, orchestrate execution (dry-run or apply) via sub-agents and tools.

High-level sequence (what runs, in order)

1) Enter Plan Mode
- The UI or CLI accepts `/plan prompts` and invokes `EnterPlanModeTool` which:
  - switches permission mode (via `prepareContextForPlanMode`) to restrict destructive tools for explorers,
  - creates an ephemeral Plan session id,
  - triggers an initial snapshot of relevant repo files (file excerpts only by default) and registers a memdir snapshot.

2) Discovery (parallel Explore agents)
- The coordinator launches a set of read-only `EXPLORE_AGENT` subagents in parallel using `AgentTool.runAgent`.
- Each explorer is constrained: read-only file IO, search, and repo metadata access.
- Explorers return structured findings: file relevance, dependency notes, and candidate edits. Findings are aggregated into a discovery surface.

3) Synthesis (Plan agents)
- A `PLAN_AGENT` (or small pool) ingests aggregated findings and synthesizes a `PlanBundle`:
  - `title`, `summary`, `steps[]` (each step: id, description, files touched, required tools, estimatedTime),
  - `attachments[]` including `file-snapshot` entries and `memref` (memdir pointers) for complex context,
  - `meta` with `producerAgent`, `createdAt`, `approvalRequired` flag.
- The plan text is rendered as the draft plan file located at `plans/{slug}.md` (draft saved via `ExitPlanModeV2Tool` or equivalent persistence call).

4) Draft persistence & attachments
- `ExitPlanModeV2Tool` (or plan-save handler) performs:
  - canonical serialization of `PlanBundle` and checksum computation (sha256) for idempotency,
  - persist attachments to memdir or artifact store and return attachment ids or signed URLs,
  - emit a `plan_file_reference` attachment message into the conversation and write a `SystemFileSnapshotMessage` containing file excerpts.

5) Approval gating
- Classifier runs automatically on the `PlanBundle` and its attachments (`classifyHandoffIfNeeded`): low-risk plans may be auto-approved; high-risk plans require human approval.
- When approval is required, a `plan_approval_request` attachment/message is posted and the system awaits approval from configured approvers.

6) Execute (optional)
- On `POST /plans/{planId}/execute` (triggered by user or approved automation) the Coordinator converts `PlanBundle.steps[]` into orchestrated actions:
  - each step maps to either a `FileEditTool` invocation, a targeted `AgentTool.runAgent` call, or an `MCP`-exposed test/task run;
  - steps are executed respecting `dependencies[]`, with idempotency keys (planId+stepId) used to avoid replays;
  - produced artifacts are collected and persisted as `ArtifactMeta` entries and linked back to the plan.

Data models (concise)
- PlanBundle (see `haymant/schemas/plan-bundle.schema.json`) — canonical plan artifact stored in `plans/` and in memdir as needed.
- plan_file_reference (attachment) — message-level attachment that points to `planId` + `planFilePath` + snapshot id.
- plan_approval_request (attachment) — message-level attachment describing approver list, status, and decision history.

API & internal endpoints (how the pieces talk)
- `POST /internal/plans` — accepts PlanBundle, attachments (or references) and returns `{planId, planFilePath, checksum}`.
- `GET /internal/plans/{planId}` — returns PlanBundle (metadata + attachment refs).
- `POST /internal/plans/{planId}/approve` — record approval decision (requires user auth).
- `POST /internal/plans/{planId}/execute` — instruct coordinator to execute steps; supports `target: dry-run|apply`.

Security & safety rules (applied during flow)
- All plan persistence & approval endpoints require auth scoped to the session/project.
- Classifier checks run pre-persist; flagged content may be redacted or set `approvalRequired=true`.
- Permission mode prevents explorers from using write-capable tools; plan execution runs under explicit executor agent identity with elevated permissions only after approval.

Attachment & snapshot strategy (practical constraints)
- Snapshots include only file excerpts (lines around matches) by default. Large binaries are referenced by `ArtifactMeta` with signed URLs.
- Default TTL for snapshot attachments: 30 days (configurable).
- Deduplicate attachments by checksum to save storage/bandwidth.

UI/UX notes (what the user sees)
- After `/plan prompts` the UI shows a progress indicator for discovery and synthesis, then displays the drafted `plans/{slug}.md` with: summary, proposed steps, files to change, and an "Request approval" button if required.
- The conversation thread receives `plan_file_reference` and optionally `plan_approval_request` messages so teammates can view and approve inline.

Examples
- User: `/plan prompts` → system: "Running discovery (3 explorers)" → then: "Draft plan saved: plans/add-tests.md (PlanBundle id: ...)" → if approval required: "Approval requested from @alice".

Implementation pointers
- Reuse existing `EXPLORE_AGENT` and `PLAN_AGENT` definitions under `src/tools/AgentTool/built-in/`.
- Persist PlanBundle using the same memdir / artifact conventions already used for handoffs (see `haymant/schemas/memory-bundle.schema.json` and `artifact-meta.schema.json`).
- Wire the `ExitPlanModeV2Tool` to call `POST /internal/plans` and to emit `plan_file_reference` attachment.

Where to look in code (short list)
- `src/commands/plan/plan.tsx` — command wiring and UI triggers.
- `src/tools/EnterPlanModeTool` / `src/tools/ExitPlanModeTool` — prepare/persist transitions.
- `src/tools/AgentTool/runAgent.ts` — launching explore/plan subagents.
- `src/tools/AgentTool/built-in/planAgent.ts` and `exploreAgent.ts` — built-in agent prompts and constraints.
- `src/types/message.ts` — message attachments (`plan_file_reference`, `plan_approval_request`).

Notes
- This file explains run-time behavior for `/plan prompts`. For implementers who need schemas and schema-driven validation, see `haymant/schemas/plan-bundle.schema.json` and update `src/types/` or API handlers accordingly.

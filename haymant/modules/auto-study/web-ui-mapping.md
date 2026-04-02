Title: Study — Web UI Mapping to Commands & Skills (`web/app/`)

Purpose
- Map web UI components to CLI commands, skills, and agent flows; document UX patterns for plan review and approval.

Goals
- Identify key components that surface commands/skills, show data flow for plan creation/approval, and list integration points with `src/bridge/`.

Files to read
- `web/app/` and `web/app/components/` — React components and pages.
- `src/commands.ts` and `src/bridge/` — how commands are routed and bridged to UI.

Quick summary
- The web app presents command palettes and skill UIs backed by the same command definitions used by the CLI. Bridge code (`src/bridge/`) routes user actions from the web to in-process command handlers or remote agents. For `/plan` flows the web UI should show a plan editor, validation errors (PlanBundle schema), and an approval CTA that triggers `POST /plans/{id}/execute`.

Deliverables
- Component map linking UI elements to command handlers and skill manifests.
- UX checklist for plan review: show diff, checksum, actor, and audit trail before execution.

Next steps
- Wire a minimal plan-review page that loads a `PlanBundle` and displays validation results using the JSON Schema.

Expanded design & code anchors
- UX responsibilities:
	- Plan creation flow: `/plan prompts` → explorer progress → draft PlanBundle view.
	- Approval flow: show diffs, checksum, approver list, and an `Execute` CTA that calls `POST /internal/plans/{planId}/execute`.
	- Real-time updates: subscribe to `plan.step.*` events for progress and step results.
- Key files/components:
	- `web/app/components/PlanEditor.tsx` — plan editor and preview.
	- `web/app/components/PlanReview.tsx` — validation UI and approval CTA.
	- `src/bridge/` — conduit between web UI and in-process command handlers.
- Implementation notes:
	- Validate `PlanBundle` client-side with the same JSON Schema used server-side for faster feedback.
	- Display artifact links (signed URLs) and allow downloading produced artifacts after step completion.
	- For large plans, offer a `dry-run` toggle to preview scheduling and estimated duration.


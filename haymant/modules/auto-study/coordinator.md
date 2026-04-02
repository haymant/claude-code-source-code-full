Title: Study — Coordinator & Scheduling (`src/coordinator/`)

Purpose
- Understand task orchestration, scheduling, retries, and how plans are executed.

Goals
- Map scheduler semantics, queueing, parallel limits, and failure handling.
- Show how `Coordinator` converts `PlanBundle` steps into `AgentTool.runAgent` calls.

Files to read
- `src/coordinator/`, `src/utils/cronScheduler.ts`, `src/utils/cronTasks.ts`, `src/tools/AgentTool/runAgent.ts`.

Deliverables
- Sequence diagrams, idempotency strategy, checklist to implement `POST /plans/{planId}/execute`.

Next steps
- Read coordinator code and extract hooks used by plan execution.

Concrete code anchors & examples
 - Key signatures to inspect in `src/coordinator/coordinatorMode.ts`:
	 - `export function matchSessionMode(sessionMode: 'coordinator'|'normal'|undefined): string|undefined`
	 - `export function getCoordinatorUserContext(mcpClients: ReadonlyArray<{name:string}>, scratchpadDir?: string): { [k:string]: string }`
	 - `export function getCoordinatorSystemPrompt(): string`

 - Example: enqueueing a plan step (pseudocode using scheduler API):

 ```ts
 // idempotencyKey = `${planId}:${stepId}`
 await persistExecutionRecord({ planId, stepId, idempotencyKey, status: 'queued' })
 scheduler.enqueue({
	 id: idempotencyKey,
	 task: async () => {
		 // spawn subagent for this step
		 await AgentTool.runAgent({ agentId, prompt, allowedTools })
		 await markStepCompleted(planId, stepId)
	 },
	 retries: { maxAttempts: 3, backoffMs: 2000 }
 })
 ```

 - Where to look:
	 - [src/coordinator/coordinatorMode.ts](src/coordinator/coordinatorMode.ts) — coordinator helper and prompts
	 - [src/tools/AgentTool/runAgent.ts](src/tools/AgentTool/runAgent.ts) — spawn/run helpers
	 - [src/utils/cronScheduler.ts] — enqueue and backoff semantics

Expanded design & code anchors
- Responsibilities: transform `PlanBundle.steps[]` into scheduled tasks, maintain plan execution state machine, reconcile retries and transient failures, and emit audit/log events per step.
- Key files to inspect:
	- `src/coordinator/index.ts` or `src/coordinator/*` (scheduler API surface).
	- `src/tools/AgentTool/runAgent.ts` — how coordinator spawns per-step subagents.
	- `src/utils/cronScheduler.ts` — rate limits, backoff, and periodic tasks.
- Implementation notes:
	- Steps should be idempotent: use `planId:stepId` as idempotency key persisted in Plan state.
	- Support `parallel` and `dependsOn` fields in step metadata; resolve a DAG before scheduling.
	- Emit `plan.step.started` / `plan.step.completed` events to the event bus for UI updates.
- Checklist to implement `POST /plans/{planId}/execute`:
	1. Validate PlanBundle checksum and auth.
	2. Resolve dependency DAG and compute execution plan (batches).
	3. Persist an execution record and mark steps as `queued`.
	4. Enqueue jobs to scheduler with idempotency keys.
	5. Provide a `dry-run` mode that validates but does not spawn agents.


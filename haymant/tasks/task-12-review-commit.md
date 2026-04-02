# Task 12 — Commit & Review Code

Brief
Apply a generated patch, create a commit, and run an automated review skill to produce feedback.

SIT Test Case
`claude-code commit --patch patch.diff --message "fix"` applies patch, creates commit, and `code-review` skill annotates it, storing comments in `ArtifactStore`.

```mermaid
sequenceDiagram
UI/CLI->>AgentTool: 1. validate & apply patch
AgentTool->>ArtifactStore: 2. persist patch artifact
QueryEngine->>SkillManager: 3. run code-review skill
SkillManager->>UI/CLI: 4. return review summary
AgentTool->>UI/CLI: 5. report commit status
```

Call 1 — Validate & apply patch
- Request specs: input: patch file, output: apply result and diff.
- Module design: `AgentTool` performs local dry-run, applies patch, and writes working-tree changes.

Call 2 — Persist patch artifact
- Request specs: input: patch content + metadata, output: artifact URI.
- Module design: `AgentTool` uploads to `ArtifactStore` for audit and rollback.

Call 3 — Run code-review skill
- Request specs: input: repo snapshot + patch, output: annotated review.
- Module design: `QueryEngine` triggers `SkillManager` to run `code-review` which returns structured comments.

Call 4 — Return review summary
- Request specs: input: annotations, output: human summary and file locations.
- Module design: `UI/CLI` formats review and links artifacts; `Coordinator` may create follow-up tasks.

Call 5 — Report commit status
- Request specs: input: VCS result, output: commit hash or failure.
- Module design: `AgentTool` returns final status; `ArtifactStore` stores commit metadata.

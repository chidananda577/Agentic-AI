# UC-15 Hooks

Hooks enforce UC-15 rules automatically without manual checks.

## Hooks

### PreToolUse.js
**Rule 14: Approval gate for external writes**

Blocks these tools unless `workspace/state/approval.json` is fresh (<24h old):
- GitHub: `createPullRequest`, `mergePullRequest`, `pushRepository`
- Jira: `createIssue`, `updateIssue`, `transitionIssue`

Logs all decisions to `workspace/logs/approvals.jsonl`.

### PostToolUse.js
**Usage capture and audit logging**

Records every tool call with:
- Timestamp, run ID, tool name, success/error
- Token usage (input, output, cache reads/writes)

Writes to:
- `workspace/logs/tool-calls.jsonl` — audit trail
- `workspace/logs/usage.jsonl` — token tracking for cost reporting

### Breaker.js
**Rule 8: Enforce 3-repair cap**

Tracks repair attempts per case in `workspace/artifacts/automation-engineer/loop-counter/{caseId}.json`.

After 3 repairs, blocks further attempts. Manual intervention required.

## Setup

Hooks are automatically loaded by Claude Code if present in `.claude/hooks/`.

Each hook exports a function:
```javascript
module.exports = function HookName(context) {
  // context = { toolName, toolUseBlock, result, error, usage, ... }
  return { allow: true/false, userMessage?: "..." };
};
```

## Logs

All decisions are logged:
- **Approvals:** `workspace/logs/approvals.jsonl`
- **Tool calls:** `workspace/logs/tool-calls.jsonl`
- **Usage:** `workspace/logs/usage.jsonl`

Each line is JSON with `runId` for session tracking.

# UC-15 Architecture

## System Overview

UC-15 automates UI test generation from approved Jira cases. The pipeline is coordinator-driven with specialized subagents for generation, validation, and triage.

```
Coordinator (main) → automation-engineer → qa-triage → approval gate → merge
```

## Components

### Coordinator (Claude Sonnet 5.5)
- Fetches one approved story via Jira MCP (`--jira-key`)
- Invokes automation-engineer subagent
- Writes state/run.json
- Requests HITL approval before merge
- Only role that writes `workspace/state/`

### Automation Engineer (Sonnet subagent)
- Writes one test per case (Page Object Model)
- Repairs failures (3-repair cap)
- Runs tests 3 times before accepting
- Returns file paths + 5-line summary
- Writes: `pages/`, `tests/`, `workspace/artifacts/automation-engineer/`

### QA Triage (Haiku subagent)
- Classifies errors
- Runs schema validation
- Formats summaries
- Writes: `workspace/artifacts/qa-triage/`

## Phases

| Phase | Role | Input | Output |
|-------|------|-------|--------|
| 1.1 | Coordinator | (load state) | state/run.json with queue |
| 1.2 | Coordinator | Jira key | Approved case + user confirmation |
| 2 | automation-engineer | Case data | Test files + manifest |
| 3 | qa-triage | Manifest + errors | Validation report |
| 4 | Coordinator | Validation report | Summary + decision |
| 5 | Coordinator | (manual) | Approval file (HITL) |
| 6 | Coordinator | Approval | PR creation + merge |

## Data Flow

```
Jira (MCP)
  ↓ (case JSON)
Coordinator (fetches, shows in plain English)
  ↓ (case inline)
automation-engineer
  ↓ (files + manifest)
workspace/artifacts/automation-engineer/
  ↓ (manifest path)
qa-triage
  ↓ (validation report)
workspace/artifacts/qa-triage/
  ↓ (report)
Coordinator
  ↓ (asks approval)
workspace/state/approval.json (HITL)
  ↓ (PreToolUse hook validates)
GitHub (MCP)
  ↓ (PR created, merged)
main branch
```

## Write Isolation

Each subagent writes only to its folder:

| Agent | Writes |
|-------|--------|
| Coordinator | `workspace/state/*` only |
| automation-engineer | `pages/`, `tests/`, `workspace/artifacts/automation-engineer/` |
| qa-triage | `workspace/artifacts/qa-triage/` |

Hooks enforce this via toolUseBlock validation.

## State & Continuity

**Short-term (run.json):**
- Current phase, case queue, decisions
- Re-read at start of every phase
- Append user corrections immediately

**Long-term (memory.json):**
- Flaky tests, locator hints, environment quirks
- Approved by QA lead
- Loaded by run-memory skill

**Summary (summary.md):**
- 40-line phase summary
- Rewritten at each phase end
- Transferred to next session for context

## Security & Approval Gates

**Rule 14: No external writes without approval**

PreToolUse hook blocks:
- `createPullRequest`, `mergePullRequest`, `pushRepository` (GitHub)
- `createIssue`, `updateIssue`, `transitionIssue` (Jira)

Approval file: `workspace/state/approval.json` (max age: 24h)
Logged: `workspace/logs/approvals.jsonl`

## Testing & Quality

**Rule 3: No sleeps, no waitForTimeout**
- ESLint blocks fixed delays
- Use web-first assertions + `waitForLoadState`

**Rule 9: Three-run rule**
- Each test runs 3 times before acceptance
- Exposes flakiness early

**Rule 8: Repair cap (3 repairs)**
- Tracked in `workspace/artifacts/automation-engineer/loop-counter/{caseId}.json`
- After 3 repairs, breaker trips
- Mark `needs-human` and move on

## CI/CD

- **Lint:** ESLint blocks `waitForTimeout`, `setTimeout`, hardcoded URLs
- **Validation:** Schema validation on manifests
- **Control tests:** `npm run test:controls` checks credential injection rules
- **Secret scan:** No tokens in git history

## Observability

**Logs:**
- `workspace/logs/tool-calls.jsonl` — all tool calls (audit trail)
- `workspace/logs/usage.jsonl` — token usage (cost tracking)
- `workspace/logs/approvals.jsonl` — approval decisions (compliance)
- `workspace/logs/self-heal.jsonl` — repair attempts
- `workspace/logs/breaker.jsonl` — circuit breaker trips

**Cost:**
- `workspace/logs/cost.json` — per-run cost summary
- Tokens: input, output, cache-read, cache-write

## See Also

- [CLAUDE.md](./CLAUDE.md) — Project rules and workspace paths
- [EVIDENCE.md](./EVIDENCE.md) — DoD checklist and verification
- [.claude/skills/ui-automation-standards/SKILL.md](./.claude/skills/ui-automation-standards/SKILL.md) — Locator rules, POM pattern
- [.claude/agents/automation-engineer.md](./.claude/agents/automation-engineer.md) — Agent prompt
- [.claude/agents/qa-triage.md](./.claude/agents/qa-triage.md) — Triage agent prompt

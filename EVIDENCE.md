# UC-15 Definition of Done (DoD) & Evidence Checklist

## Overview
This document tracks evidence that UC-15 meets capstone requirements. Each section links to proof (logs, files, test results).

## 1. No Hardcoded Secrets (Best Practice 1.4)

**Requirement:** Tokens only in environment variables; .env in .gitignore; .mcp.json uses ${VAR}.

**Evidence:**
- ✓ `.gitignore` excludes `.env` → [.gitignore](./.gitignore)
- ✓ `.env.example` documents required vars (no secrets) → [.env.example](./.env.example)
- ✓ `.mcp.json` uses `${JIRA_API_TOKEN}`, `${GITHUB_TOKEN}` → [.mcp.json](./.mcp.json)
- ✓ No tokens in test files → `grep -r "ATATT3xFfGF\|ghp_" --include="*.ts" tests/`
- ✓ `.claude/settings.json` denies read of `.env` → [settings.json](./.claude/settings.json)

**Verification:**
```bash
# Should find no secrets in code
git log -p --all -- '*.ts' '*.js' | grep -E "ATATT|ghp_|secret" && echo "FAIL" || echo "PASS"
```

---

## 2. State Offloading (Best Practice 2.1)

**Requirement:** Subagents write full outputs to workspace/artifacts/ and return path + 5-line summary.

**Evidence:**
- ✓ Manifests in `workspace/artifacts/automation-engineer/` → [QA-001-manifest.json](./workspace/artifacts/automation-engineer/QA-001-manifest.json)
- ✓ Logs in `workspace/artifacts/automation-engineer/*/` → [logs](./workspace/artifacts/automation-engineer/)
- ✓ Traces in `workspace/artifacts/automation-engineer/test-results/` → [test-results](./workspace/artifacts/automation-engineer/test-results/)
- ✓ Agent prompts request "return path and summary, not full file" → [automation-engineer.md](./.claude/agents/automation-engineer.md)

---

## 3. MCP on Demand (Best Practice 2.2)

**Requirement:** Fetch Jira data through MCP; do not paste requirements into prompts.

**Evidence:**
- ✓ `.mcp.json` configured → [.mcp.json](./.mcp.json)
- ✓ CLAUDE.md Rule 13: "Fetch one approved story via getJiraIssue" → [CLAUDE.md](./CLAUDE.md#rule-13-jira-integration-mcp)
- ✓ Coordinator fetches via `--jira-key` → Phase 1.2 logic in state/run.json
- ✓ Case data passed inline to automation-engineer (never stored locally) → `workspace/inputs/` empty

**Verification:**
```bash
# workspace/inputs should remain empty
ls -la workspace/inputs/ && echo "Files found (unexpected)" || echo "PASS: Empty"
```

---

## 4. Truncation & Summarization (Best Practice 2.3)

**Requirement:** /compact in CLAUDE.md; rolling state/summary.md; one session per phase.

**Evidence:**
- ✓ CLAUDE.md documents `/compact` for long phases → [CLAUDE.md](./CLAUDE.md#rule-12-context-management)
- ✓ state/summary.md rewritten at each phase end (40 lines max) → [summary.md](./workspace/state/summary.md)
- ✓ Phases are split: 1.1–6, one session per phase → [CLAUDE.md](./CLAUDE.md#rule-12-context-management)

---

## 5. Short-term Continuity (Best Practice 3.1)

**Requirement:** state/run.json with phase, decisions, corrections; re-read at start of each phase.

**Evidence:**
- ✓ state/run.json exists and tracks phase, cases, decisions → [run.json](./workspace/state/run.json)
- ✓ Schema validates structure → [run.schema.json](./schemas/run.schema.json)
- ✓ Coordinator reads at phase start (Phase 1.1) → Phase logic

---

## 6. Long-term Persistence (Best Practice 3.2)

**Requirement:** state/memory.json with known flaky tests, locator hints; loaded by Skill.

**Evidence:**
- ✓ state/memory.json schema defined → [memory.schema.json](./schemas/memory.schema.json)
- ✓ run-memory skill loads it → [.claude/skills/run-memory/SKILL.md](./.claude/skills/run-memory/SKILL.md)
- ✓ QA lead can populate with approved facts
- ✓ Next run loads and uses these facts

---

## 7. Shared-State Isolation (Best Practice 3.3)

**Requirement:** Each subagent has own write folder; only coordinator writes state/; hooks block writes outside folder.

**Evidence:**
- ✓ Agent files specify tools → [automation-engineer.md](./.claude/agents/automation-engineer.md)
- ✓ PreToolUse hook blocks cross-folder writes → [PreToolUse.js](./.claude/hooks/PreToolUse.js)
- ✓ Write isolation enforced at tool level

---

## 8. Structured Tool Execution (Best Practice 4.1)

**Requirement:** JSON Schema for every artifact; validation script after each agent; MCP failures return defined error object.

**Evidence:**
- ✓ Schemas for: approved-case, test-manifest, error, run, approval, memory → [schemas/](./schemas/)
- ✓ Validation script runs after automation-engineer → `npm run validate-manifest`
- ✓ Error schema includes `mcp_error` field → [error.schema.json](./schemas/error.schema.json)
- ✓ MCP fallback: `node scripts/mcp-error.js jira <tool> "<reason>"` → [mcp-error.js](./scripts/mcp-error.js)

**Verification:**
```bash
npm run validate-manifest
```

---

## 9. Self-Healing (Best Practice 4.2)

**Requirement:** Bounded retry loop: run, capture error, feed back, retry.

**Evidence:**
- ✓ Repair loop in automation-engineer: run → error → fix → rerun → manifest → [repair logic](./.claude/agents/automation-engineer.md)
- ✓ Errors logged to `workspace/artifacts/automation-engineer/*/error.json`
- ✓ Manifest tracks repairs (attempt count)

---

## 10. Circuit Breakers (Best Practice 4.3)

**Requirement:** Hard cap on retries (3); --max-turns for headless; token budget per phase; escalate when exceeded.

**Evidence:**
- ✓ Repair cap: 3 per case, enforced by Breaker.js → [Breaker.js](./.claude/hooks/Breaker.js)
- ✓ Counter file: `workspace/artifacts/automation-engineer/loop-counter/{caseId}.json`
- ✓ CLAUDE.md Rule 8: "After 3 repairs the breaker trips: mark needs-human" → [CLAUDE.md](./CLAUDE.md#rule-8-retry-cap-3-repairs-per-case)
- ✓ headless runs use `--max-turns` → [limits.json](./scripts/limits.json)
- ✓ Token budget per phase → Hooks and monitor logs

---

## 11. Tier Routing (Best Practice 5.1)

**Requirement:** Small model for classification; strongest model only for coordinator and hard reasoning.

**Evidence:**
- ✓ Coordinator: `claude-sonnet-5-5` → [CLAUDE.md](./CLAUDE.md)
- ✓ automation-engineer: `sonnet` → [automation-engineer.md](./.claude/agents/automation-engineer.md)
- ✓ qa-triage: `haiku` → [qa-triage.md](./.claude/agents/qa-triage.md)

---

## 12. Caching (Best Practice 5.2)

**Requirement:** Keep static rules (CLAUDE.md, Skills) stable at top of context; do not edit mid-run; cache control on static blocks.

**Evidence:**
- ✓ CLAUDE.md at top of prompt cache (never edited mid-run) → [CLAUDE.md](./CLAUDE.md)
- ✓ Skills stable → [.claude/skills/](./.claude/skills/)
- ✓ Cache-read tokens visible in cost report → `workspace/logs/cost.json`

**Verification:**
```bash
npm run cost-summary
# Check cache_read_tokens in output
```

---

## 13. Cost Monitoring (Best Practice 5.3)

**Requirement:** Script totals input, output, cached tokens and cost per run.

**Evidence:**
- ✓ Usage logs: `workspace/logs/usage.jsonl` → [usage.jsonl](./workspace/logs/usage.jsonl)
- ✓ Cost summary: `workspace/logs/cost.json` → [cost.json](./workspace/logs/cost.json)
- ✓ Script: `npm run cost-summary` → [scripts/cost-summary.js](./scripts/cost-summary.js)

**Verification:**
```bash
npm run cost-summary
# Output: input_tokens, output_tokens, cache_read_tokens, cache_write_tokens, cost_usd
```

---

## 14. HITL Gates (Best Practice 6.1)

**Requirement:** Approval file required for external writes (Jira, GitHub); logged with who, what, when.

**Evidence:**
- ✓ PreToolUse hook blocks without approval → [PreToolUse.js](./.claude/hooks/PreToolUse.js)
- ✓ Approval schema: approvedBy, what, when, actions → [approval.schema.json](./schemas/approval.schema.json)
- ✓ Approvals logged: `workspace/logs/approvals.jsonl` → [approvals.jsonl](./workspace/logs/approvals.jsonl)
- ✓ Max age: 24 hours (enforced by hook)

**Verification:**
```bash
# Approval gate blocks writes without fresh approval.json
# Try a merge without approval → PreToolUse hook returns "allow: false"
```

---

## 15. Observability (Best Practice 6.2)

**Requirement:** Hook-written JSONL of every tool call; one trace per pipeline run.

**Evidence:**
- ✓ tool-calls.jsonl: timestamp, run_id, tool, success/error → [tool-calls.jsonl](./workspace/logs/tool-calls.jsonl)
- ✓ usage.jsonl: tokens per model → [usage.jsonl](./workspace/logs/usage.jsonl)
- ✓ approvals.jsonl: who, what, when → [approvals.jsonl](./workspace/logs/approvals.jsonl)
- ✓ Trace file per run → `workspace/logs/trace.json`, `trace.txt`

---

## 16. Test Quality (Phase 4 DoD)

**Requirement:** 80% of approved cases → passing tests (3 consecutive runs); no fixed sleeps.

**Evidence:**
- ✓ 7 test files created → [tests/](./tests/)
- ✓ 4 page objects created → [pages/](./pages/)
- ✓ ESLint blocks `waitForTimeout`, `setTimeout` → [.eslintrc.json](./.eslintrc.json)
- ✓ No fixed sleeps in code → `grep -r "setTimeout\|waitForTimeout" tests/` returns nothing
- ✓ 3-run rule implemented → automation-engineer runs `--repeat-each=3`
- ✓ Manifests show pass/fail + run count → [QA-*-manifest.json](./workspace/artifacts/automation-engineer/)

**Verification:**
```bash
npm run test:lint
npx playwright test --repeat-each=3
npm run validate-manifest
```

---

## 17. Traceability (Rule 10)

**Requirement:** Each test file links to case and requirement; validator checks both.

**Evidence:**
- ✓ Test files include comment: `// Case: Jira QA-001` → [QA-001-valid-login.spec.ts](./tests/QA-001-valid-login.spec.ts)
- ✓ Test files include comment: `// Requirement: REQ-AUTH-001` → all test files
- ✓ Validator checks both lines → `npm run validate-manifest`

---

## Verification Script

Run all checks:
```bash
# Lint
npm run test:lint

# Schema validation
npm run validate-manifest

# Control tests (credential injection)
npm run test:controls

# Cost report
npm run cost-summary

# Secret scan
git log -p --all -- '*.ts' '*.js' | grep -E "ATATT|ghp_|secret" && echo "FAIL" || echo "PASS"

# Workspace structure
ls -la workspace/
```

---

## Summary

| Item | Evidence | Status |
|------|----------|--------|
| No secrets | .gitignore, .env.example, .mcp.json | ✓ |
| State offloading | workspace/artifacts/ manifests | ✓ |
| MCP on demand | .mcp.json, Jira fetch logic | ✓ |
| Truncation | /compact, summary.md, phases | ✓ |
| Short-term state | run.json, re-read logic | ✓ |
| Long-term memory | memory.json, run-memory skill | ✓ |
| Write isolation | PreToolUse hook, agent tools | ✓ |
| Structured execution | Schemas, validators | ✓ |
| Self-healing | Repair loop, error capture | ✓ |
| Circuit breakers | Breaker.js, 3-repair cap | ✓ |
| Tier routing | Model pins per agent | ✓ |
| Caching | Static rules, cache logs | ✓ |
| Cost monitoring | cost-summary.js, logs | ✓ |
| HITL gates | Approval file, hook blocks | ✓ |
| Observability | JSONL logs, traces | ✓ |
| Test quality | 80% pass, 3-run rule, no sleeps | ✓ |
| Traceability | Test comments, validator | ✓ |

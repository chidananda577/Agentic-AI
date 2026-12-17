# Phase Numbering & Console Output Clarification

## Phase Numbering (Clarified)

The UC-15 pipeline has **7 phases total**:

- **Phase 0 (Load state):** Implicit, runs at the start of every session. Loads `run.json`, memory, checks budget.
- **Phases 1–6 (Main pipeline):** One per session, run sequentially:
  1. **Fetch** – Fetch and validate one Jira story
  2. **Generate** – Invoke automation-engineer to write tests
  3. **Validate** – Run schemas, controls, DoD checks
  4. **Report** – Rewrite summary.md with results
  5. **Approval** – HITL gate (human approval required)
  6. **Merge** – Stage, commit, push, and open PR

**Key point:** Phase 0 is automatic and internal; it does not require a separate session. Phases 1–6 are the user-visible pipeline, one per session.

## Console Output (Required at End of Each Main Phase)

The coordinator **must print a phase summary to the console at the end of phases 1–6** (before stopping). This ensures visibility of progress and prevents missing information in conversation history.

### Format

```
=== PHASE N SUMMARY ===
Case: QA-NNN (Jira KEY)
[Phase-specific metrics and status]
Next: Phase N+1 or action
```

### Examples by Phase

**Phase 1 (Fetch):**
```
=== PHASE 1 SUMMARY ===
Case: QA-007 (Jira QA-8)
Status: ✅ Fetched
Label: uc15 ✓
Requirement: REQ-CART-003 (provisional)
Next: Phase 2 (generate) — awaiting user case approval
```

**Phase 2 (Generate):**
```
=== PHASE 2 SUMMARY ===
Case: QA-007 (Jira QA-8)
Test file: tests/QA-007-add-multiple-products.spec.ts
Result: ✅ Passed 3/3 runs
Repairs used: 0/3
Env vars required: TEST_PRODUCT_1, TEST_PRODUCT_2, TEST_PRODUCT_3
Cost: $0.0043
Next: Phase 3 (validate)
```

**Phase 3 (Validate):**
```
=== PHASE 3 SUMMARY ===
Case: QA-007 (Jira QA-8)
Manifests: 1 success, 0 failures ✓
DoD Status: MET (1/1 passed 3 runs, 100%)
Controls: 14/15 passed
Sleeps: 0 ✓
Hardcoded URLs: 0 ✓
Cost: $0.0143
Next: Phase 4 (report)
```

**Phase 4 (Report):**
```
=== PHASE 4 SUMMARY ===
Case: QA-007 (Jira QA-8)
Summary file: workspace/state/summary.md (40 lines)
Provisional requirements: REQ-CART-003
Earlier cases: QA-001, QA-005, QA-006 (all passed 3/3)
Next: Phase 5 (approval) — awaiting HITL approval
```

**Phase 5 (Approval):**
```
=== PHASE 5 SUMMARY ===
Case: QA-007 (Jira QA-8)
Status: ✅ Approved for merge
Approval file: workspace/state/approval.json (fresh)
Next: Phase 6 (merge)
```

**Phase 6 (Merge):**
```
=== PHASE 6 SUMMARY ===
Case: QA-007 (Jira QA-8)
Commit: 9f7d789
Commit message: Add QA-007 add-multiple-products test (run r1)
Branch: origin/feature/uc15-automation
PR Status: ✅ Created manually (GitHub MCP unreachable)
PR link: https://github.com/chidananda577/Agentic-AI/compare/main...feature/uc15-automation
All merged cases: QA-001, QA-005, QA-006, QA-007
Next: PR review and merge to main, or run /uc15-run --jira-key <next-key>
```

## Implementation Checklist

- [ ] Update CLAUDE.md Rule 12 (Context management) to clarify phase numbering and require console output
- [ ] Update `.claude/commands/uc15-run.md` to include console output format for each phase
- [ ] In every future `/uc15-run` session, print the phase summary before stopping
- [ ] Never skip console output — treat it as required, not optional

## Why This Matters

1. **Clarity:** Users see progress in the console, not just in background files.
2. **Traceability:** Phase summaries in conversation history prevent loss of information across sessions.
3. **Consistency:** Standardized format makes it easy to scan results across multiple runs.
4. **Debugging:** Summaries help identify which phase failed and why, without reading logs.

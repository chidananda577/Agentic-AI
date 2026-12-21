# Run Memory Skill

## Overview
Loads long-term memory facts (flaky tests, locator hints, environment quirks) approved by QA lead at the start of each run.

## When to Use
Invoke at **Phase 1.1 (Load State)** to populate memory before generation starts.

## Loaded Facts

Memory file: `workspace/state/memory.json`

### Flaky Tests
```json
{
  "testId": "UC-QA-007-add-multiple-products",
  "flakiness": "intermittent",
  "workaround": "Add wait for cart count to stabilize",
  "approvedBy": "QA Lead"
}
```

**Used by:** automation-engineer to avoid creating known flaky patterns.

### Locator Hints
```json
{
  "page": "ProductsPage",
  "element": "product_add_button",
  "hint": "Button text varies (Add, Add to Cart, ...)",
  "preferredLocator": "getByRole('button', { name: /add/i })"
}
```

**Used by:** automation-engineer to select stable locators for similar pages.

### Environment Quirks
```json
{
  "environment": "staging",
  "issue": "Headers timeout after 10 requests",
  "workaround": "Add 500ms delay between requests"
}
```

**Used by:** automation-engineer to adjust timeouts for target environment.

## Implementation

### Phase 1.1 Setup
```bash
# Load memory from file
node scripts/load-memory.js

# Output: Populates context with approved facts
```

### How automation-engineer Uses It
1. At start of generation, load facts from context
2. When generating tests, check against flaky test list
3. For known pages, use preferred locators from hints
4. Adjust timeouts for environment quirks
5. Add extra waits for known flaky patterns

### Example Usage in Test

Before memory:
```typescript
// Generic locator (might be flaky)
await page.getByRole('button').click(); // Which button?
```

After loading memory (prefers specific locator):
```typescript
// Using hint from memory
await page.getByRole('button', { name: /add/i }).click();
```

## Updating Memory

**Who:** QA lead only
**When:** After observing a pattern in 2+ test runs
**Where:** `workspace/state/memory.json`

### Example Addition
After observing QA-007 flakiness:

```json
{
  "flakyTests": [
    {
      "testId": "UC-QA-007-add-multiple-products",
      "flakiness": "timing-sensitive",
      "workaround": "Wait for cart count to stabilize before checkout",
      "approvedBy": "QA Lead (2026-12-21)"
    }
  ]
}
```

Then automation-engineer will use:
```typescript
// From workaround
await page.getByText(/items in cart/i).waitFor({ timeout: 3000 });
```

## Memory Lifecycle

1. **Phase 1.1:** Load from `workspace/state/memory.json`
2. **Phases 2–4:** Automation engineer reads facts from context
3. **Phase 5–6:** QA lead reviews run results, decides to add new facts
4. **Next run:** New facts loaded and used immediately

## See Also
- [memory.schema.json](../../schemas/memory.schema.json)
- [CLAUDE.md](../../CLAUDE.md) Rule 12 (Context management)

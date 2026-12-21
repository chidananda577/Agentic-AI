# UI Automation Standards Skill

## Locator Priority (Strict Order)

Always follow this order. Only move to the next level if the current level is unavailable.

### 1. getByRole (Semantic)
Most robust. Uses accessibility tree.
```typescript
// Button by role + name
page.getByRole('button', { name: /sign in/i })

// Link by role + name
page.getByRole('link', { name: /dashboard/i })

// Textbox by role
page.getByRole('textbox', { name: /username/i })

// Radio by role + name
page.getByRole('radio', { name: /option a/i })
```

**Why:** Semantic locators are resilient to CSS/HTML changes and reflect actual accessibility.

### 2. getByLabel / getByPlaceholder
Next best: explicitly linked or placeholder text.
```typescript
// By associated label
page.getByLabel('Password')

// By placeholder text
page.getByPlaceholder('Enter your email')
```

**Why:** Labels and placeholders are more stable than visual CSS.

### 3. getByTestId
Test IDs are acceptable if added explicitly by developers.
```typescript
page.getByTestId('login-form-submit')
```

**Why:** Test IDs are intentional and won't change unintentionally. Only use if developer added `data-testid`.

### 4. getByText
As a last resort for text content.
```typescript
// Exact match
page.getByText('Submit')

// Regex match
page.getByText(/submit/i)
```

**Why:** Text content can be fragile (copy changes, translations, etc.).

### 5. CSS Selector / XPath (Last Resort)
Only if above options fail. **Always comment why.**
```typescript
// Comment: No accessible name on button, test ID not added by dev
page.locator('button.submit-btn')

// Comment: Dynamic ID, using parent traversal
page.locator('div.login-form >> button:last-child')

// Comment: Legacy code, no semantic markup
page.locator('xpath=//*[@id="submit"]')
```

**Why:** CSS/XPath are brittle and break with layout changes.

---

## Page Object Model (POM) Template

```typescript
import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly submitButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.submitButton = page.getByRole('button', { name: /sign in/i });
    this.errorMessage = page.getByText(/invalid credentials/i);
  }

  async goto() {
    await this.page.goto(`${process.env.BASE_URL}/login`);
    await this.page.waitForLoadState('networkidle');
  }

  async login(username: string, password: string) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.submitButton.click();
  }

  async waitForError() {
    await this.errorMessage.waitFor({ state: 'visible' });
  }

  async isErrorVisible(): Promise<boolean> {
    return this.errorMessage.isVisible();
  }
}
```

**Rules:**
- One class per page
- Locators as properties (read-only)
- Methods for user interactions
- No test logic in POM (assertions belong in tests)
- Constructor takes `page`

---

## Wait Rules (No Fixed Sleeps)

### Ban These Patterns
```typescript
// ✗ BANNED: Fixed sleep
await page.waitForTimeout(1000);
await new Promise(r => setTimeout(r, 2000));

// ✗ BANNED: Sleep before action (racy)
await page.waitForTimeout(500);
await button.click();
```

### Use These Instead

**Wait for load state:**
```typescript
// After navigation
await page.goto(url);
await page.waitForLoadState('networkidle'); // or 'load', 'domcontentloaded'
```

**Wait for element visibility:**
```typescript
// Before interacting
await button.waitFor({ state: 'visible', timeout: 5000 });
await button.click();
```

**Web-first assertions:**
```typescript
// Element exists and is visible
await expect(button).toBeVisible();

// Element has text
await expect(heading).toContainText('Dashboard');

// Element is enabled
await expect(submitBtn).toBeEnabled();

// All 3 runs must pass these
```

**Wait for specific condition:**
```typescript
// Wait for navigation to complete
await Promise.all([
  page.waitForNavigation(),
  page.getByRole('button').click(),
]);
```

---

## Test Naming Convention

Format: `UC[case-id]-[brief-name].spec.ts`

Examples:
```typescript
// UC-QA-001-valid-login.spec.ts
test('UC-QA-001-valid-login', async ({ page }) => { ... });

// UC-QA-003-invalid-password.spec.ts
test('UC-QA-003-invalid-password', async ({ page }) => { ... });

// UC-QA-005-add-to-cart.spec.ts
test('UC-QA-005-add-to-cart', async ({ page }) => { ... });
```

Naming components:
- **UC** = use case (always)
- **[case-id]** = Jira case ID (QA-001, QA-003, etc.)
- **[brief-name]** = one or two words describing the action (valid-login, invalid-password, add-to-cart)

---

## Playwright Best Practices

### 1. Use Fixtures for Common Setup
```typescript
import { test as base } from '@playwright/test';

type TestFixtures = {
  loginPage: LoginPage;
};

const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },
});

test('UC-QA-001-valid-login', async ({ loginPage }) => {
  await loginPage.login(process.env.TEST_USER!, process.env.TEST_PASSWORD!);
  await expect(loginPage.page).toHaveURL(/dashboard/);
});
```

### 2. Test Data from Environment
```typescript
// ✓ Correct
const username = process.env.TEST_USER;
const password = process.env.TEST_PASSWORD;

// ✗ Wrong
const username = 'standard_user';
const password = 'secret_sauce';
```

### 3. Assertions at End of Test
```typescript
test('UC-QA-005-add-to-cart', async ({ page }) => {
  const productsPage = new ProductsPage(page);
  await productsPage.goto();

  // Actions
  await productsPage.addProductToCart('Sauce Labs Backpack');

  // Assertions
  await expect(productsPage.cartCount).toContainText('1');
  await expect(productsPage.confirmationMessage).toBeVisible();
});
```

### 4. Handle Dynamic Content
```typescript
// Wait for specific count
await expect(page.getByRole('listitem')).toHaveCount(5);

// Wait for new elements (after action)
await Promise.all([
  page.waitForNavigation(),
  page.getByRole('link', { name: /checkout/i }).click(),
]);
```

---

## Error Classification & Repair

### Error: Element Not Found

**Symptom:** `Locator.click: Target page, context or browser has been closed`

**Fix:**
1. Check if locator exists: `await locator.isVisible()`
2. Add wait before action: `await locator.waitFor({ state: 'visible' })`
3. Verify URL is correct: `await page.goto(url)`

**Code Example:**
```typescript
// Before (fails)
await page.getByRole('button', { name: /submit/i }).click();

// After (passes)
const submitBtn = page.getByRole('button', { name: /submit/i });
await submitBtn.waitFor({ state: 'visible', timeout: 5000 });
await submitBtn.click();
```

### Error: Assertion Failed

**Symptom:** `Timeout 5000ms exceeded waiting for expect(locator).toBeVisible()`

**Fix:**
1. Verify element loads: check network activity
2. Add wait for page load state
3. Check if element is hidden by CSS (opacity: 0, display: none)

**Code Example:**
```typescript
// Before (flaky)
await page.goto(url);
await expect(page.getByText('Welcome')).toBeVisible();

// After (stable)
await page.goto(url);
await page.waitForLoadState('networkidle');
await expect(page.getByText('Welcome')).toBeVisible();
```

### Error: Timeout During Navigation

**Symptom:** `Timeout 30000ms exceeded waiting for loadState('networkidle')`

**Fix:**
1. Use `'load'` instead of `'networkidle'` (faster)
2. Increase timeout for slow pages
3. Skip wait if navigation completes before timeout

**Code Example:**
```typescript
// Before (too strict)
await page.waitForLoadState('networkidle');

// After (practical)
await page.waitForLoadState('load');
// or
await page.waitForLoadState('networkidle').catch(() => {}); // fail-open
```

---

## Validation Checklist

Before submitting a test:

- [ ] File named: `UC[case-id]-[brief-name].spec.ts`
- [ ] Has traceability: `// Case: Jira QA-XXX` and `// Requirement: REQ-*`
- [ ] No hardcoded credentials or URLs (all from env vars)
- [ ] No `waitForTimeout`, `setTimeout`
- [ ] All test data from `process.env.*`
- [ ] Uses getByRole/getByLabel/getByTestId first (locator priority)
- [ ] Page objects in separate files, no raw selectors in test
- [ ] All 3 consecutive runs pass: `npx playwright test --repeat-each=3`
- [ ] Manifest created with repair count and run results

---

## Examples

See: [tests/](../../tests/) and [pages/](../../pages/)

## See Also
- [CLAUDE.md](../../CLAUDE.md)
- [automation-engineer.md](../agents/automation-engineer.md)

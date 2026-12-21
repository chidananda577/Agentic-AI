// Case: Jira QA-1
// Requirement: REQ-AUTH-001
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test('UC-QA-001-valid-login', async ({ page }) => {
  if (!process.env.TEST_USER || !process.env.TEST_PASSWORD || !process.env.BASE_URL) {
    throw new Error('TEST_USER, TEST_PASSWORD, and BASE_URL env vars must be set');
  }

  const login = new LoginPage(page);

  // Step 1: Open BASE_URL
  await login.goto();
  await login.username.waitFor({ state: 'visible' });

  // Step 2: Enter TEST_USER in the Username field
  // Step 3: Enter TEST_PASSWORD in the Password field
  // Step 4: Click the Login button
  await login.login(process.env.TEST_USER, process.env.TEST_PASSWORD);

  // Expected: Wait for navigation and verify redirection to /inventory.html
  await page.waitForLoadState('domcontentloaded');
  expect(page.url()).toContain('/inventory.html');

  // Expected: Product items are displayed (at least one visible)
  const productItems = page.getByRole('button', { name: /View details for/ });
  await expect(productItems.first()).toBeVisible();

  // Expected: Page contains "Swag Labs" title (indicating Products page)
  const pageTitle = page.getByText('Swag Labs');
  await expect(pageTitle).toBeVisible();
});

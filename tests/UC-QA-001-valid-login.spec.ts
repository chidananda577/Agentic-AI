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
  await expect(page).toHaveURL(/inventory\.html/);

  // Expected: "Products" title is visible
  const pageTitle = page.locator('span.title');
  await expect(pageTitle).toHaveText('Products');

  // Expected: Product list is displayed (at least one product visible)
  const productList = page.locator('.inventory_list');
  await expect(productList).toBeVisible();
  const productItem = productList.locator('.inventory_item').first();
  await expect(productItem).toBeVisible();
});

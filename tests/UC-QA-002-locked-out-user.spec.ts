// Case: Jira QA-2
// Requirement: REQ-AUTH-002
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test('UC-QA-002-locked-out-user', async ({ page }) => {
  if (!process.env.BASE_URL) {
    throw new Error('BASE_URL env var must be set');
  }

  const login = new LoginPage(page);

  // Step 1: Open BASE_URL
  await login.goto();
  await login.username.waitFor({ state: 'visible' });

  // Step 2: Enter locked_out_user in the Username field
  // Step 3: Enter secret_sauce in the Password field
  // Step 4: Click the Login button
  await login.login('locked_out_user', 'secret_sauce');

  // Expected: User stays on the login page (URL should not contain /inventory.html)
  await page.waitForLoadState('domcontentloaded');
  expect(page.url()).not.toContain('/inventory.html');

  // Expected: Error message is displayed
  await login.errorMessage.waitFor({ state: 'visible' });
  await expect(login.errorMessage).toBeVisible();
  await expect(login.errorMessage).toContainText(/locked|blocked|locked out/i);
});

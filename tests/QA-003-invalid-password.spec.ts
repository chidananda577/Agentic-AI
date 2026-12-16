// Case: Jira QA-4
// Requirement: REQ-AUTH-001
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test('UC-QA-003-invalid-password', async ({ page }) => {
  const login = new LoginPage(page);

  await login.goto();
  await login.login(process.env.TEST_USER!, process.env.TEST_INVALID_PASSWORD!);

  await expect(page).toHaveURL(process.env.BASE_URL!);
  await expect(login.errorMessage).toHaveText(
    'Epic sadface: Username and password do not match any user in this service',
  );
});

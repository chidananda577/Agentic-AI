// Case: Jira QA-1
// Requirement: REQ-AUTH-001
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';

test('UC-QA-001-valid-login', async ({ page }) => {
  if (!process.env.TEST_USER || !process.env.TEST_PASSWORD || !process.env.BASE_URL) {
    throw new Error('TEST_USER, TEST_PASSWORD, and BASE_URL env vars must be set');
  }

  const login = new LoginPage(page);
  const products = new ProductsPage(page);

  // Step 1: Open BASE_URL
  await login.goto();
  await expect(login.username).toBeVisible();

  // Steps 2-4: Enter credentials and click Login
  await login.login(process.env.TEST_USER, process.env.TEST_PASSWORD);

  // Expected: redirected to Products page
  await expect(page).toHaveURL(/\/inventory\.html/);
  await expect(products.title).toHaveText('Products');
  await expect(products.productList).toBeVisible();
  await expect(products.productItems.first()).toBeVisible();
});

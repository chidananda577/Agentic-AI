// Case: Jira QA-1
// Requirement: REQ-AUTH-001
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';

test('UC-QA-001-valid-login', async ({ page }) => {
  const login = new LoginPage(page);
  const products = new ProductsPage(page);

  await login.goto();
  await login.login(process.env.TEST_USER!, process.env.TEST_PASSWORD!);

  await expect(page).toHaveURL(/\/inventory\.html/);
  await expect(products.title).toHaveText('Products');
  await expect(products.productList).toBeVisible();
});

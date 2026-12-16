// Case: Jira QA-5
// Requirement: REQ-CART-001
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

test('UC-QA-005-add-to-cart', async ({ page }) => {
  const product = process.env.TEST_PRODUCT;
  if (!product) {
    throw new Error('TEST_PRODUCT env var is not set');
  }
  const login = new LoginPage(page);
  const products = new ProductsPage(page);
  const cart = new CartPage(page);

  // Steps 1-3
  await login.goto();
  await login.login(process.env.TEST_USER!, process.env.TEST_PASSWORD!);
  await products.addToCart(product);

  // Step 4 expected: badge shows 1; button changes to Remove
  await expect(products.cartBadge).toHaveText('1');
  await expect(products.removeButton(product)).toBeVisible();

  // Step 5
  await products.openCart();

  // MEM-001: assert cart page title first
  await expect(cart.title).toHaveText('Your Cart');
  await expect(cart.cartItem(product)).toBeVisible();
  await expect(cart.itemQuantity(product)).toHaveText('1');
});

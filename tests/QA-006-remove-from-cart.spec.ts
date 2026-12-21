// Case: Jira QA-7
// Requirement: REQ-CART-002
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

test('UC-QA-006-remove-from-cart', async ({ page }) => {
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
  await products.openCart();

  // Step 4
  await expect(cart.title).toHaveText('Your Cart');
  await expect(cart.cartItem(product)).toBeVisible();

  // Step 5
  await cart.removeItem(product);

  // Expected 1 and 2: product removed, badge gone
  await expect(cart.cartItem(product)).toHaveCount(0);
  await expect(cart.cartBadge).toHaveCount(0);

  // Step 7
  await cart.reload();

  // Expected 3: product does not come back
  await expect(cart.title).toHaveText('Your Cart');
  await expect(cart.cartItem(product)).toHaveCount(0);
});

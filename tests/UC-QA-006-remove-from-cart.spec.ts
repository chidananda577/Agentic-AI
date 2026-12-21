// Case: Jira QA-7
// Requirement: REQ-CART-002
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

test('UC-QA-006-remove-from-cart', async ({ page }) => {
  if (!process.env.TEST_USER || !process.env.TEST_PASSWORD || !process.env.BASE_URL) {
    throw new Error('TEST_USER, TEST_PASSWORD, and BASE_URL env vars must be set');
  }

  const login = new LoginPage(page);
  const products = new ProductsPage(page);
  const cart = new CartPage(page);

  // Step 1: Log in as standard_user with secret_sauce
  await login.goto();
  await expect(login.username).toBeVisible();
  await login.login(process.env.TEST_USER, process.env.TEST_PASSWORD);
  await expect(page).toHaveURL(/\/inventory\.html/);

  // Step 2: Add "Sauce Labs Backpack" to cart
  const productName = 'Sauce Labs Backpack';
  await products.addToCart(productName);

  // Verify product added: cart badge appears
  await expect(products.cartBadge).toHaveText('1');

  // Step 3: Click the cart icon
  await products.openCart();
  await expect(page).toHaveURL(/\/cart\.html/);

  // Step 4: Verify "Sauce Labs Backpack" is in cart
  const itemInCart = cart.cartItem(productName);
  await expect(itemInCart).toBeVisible();
  await expect(cart.itemName(productName)).toHaveText(productName);

  // Step 5: Click Remove button
  await cart.removeItem(productName);

  // Step 6: Verify product removed from cart
  await expect(itemInCart).toBeHidden();
  // Cart badge should disappear when empty
  await expect(cart.cartBadge).toBeHidden();

  // Step 7: Refresh the page
  await cart.reload();

  // Expected: Product doesn't reappear after refresh
  const itemAfterRefresh = cart.cartItem(productName);
  await expect(itemAfterRefresh).toBeHidden();
  // Badge should still be gone
  await expect(cart.cartBadge).toBeHidden();
});

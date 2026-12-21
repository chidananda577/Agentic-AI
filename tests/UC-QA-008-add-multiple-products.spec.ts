// Case: Jira QA-8
// Requirement: REQ-CART-002
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

test('UC-QA-008-add-multiple-products', async ({ page }) => {
  const names = [
    process.env.TEST_PRODUCT_1,
    process.env.TEST_PRODUCT_2,
    process.env.TEST_PRODUCT_3,
  ];
  if (names.some((n) => !n)) {
    throw new Error('TEST_PRODUCT_1..3 env vars must be set');
  }
  const productNames = names as string[];
  const login = new LoginPage(page);
  const products = new ProductsPage(page);
  const cart = new CartPage(page);

  // Steps 1-4: Login and add three products to cart
  await login.goto();
  await login.login(process.env.TEST_USER!, process.env.TEST_PASSWORD!);
  await page.waitForLoadState('domcontentloaded');
  await products.productList.waitFor({ state: 'visible' });
  const prices: string[] = [];
  for (const name of productNames) {
    prices.push(await products.getPrice(name));
    await products.addToCart(name);
  }

  // Step 5: Verify cart badge displays 3
  await expect(products.cartBadge).toHaveText('3');

  // Step 6: Click cart icon
  await products.openCart();
  await expect(cart.title).toHaveText('Your Cart');

  // Step 7: Verify all three products displayed in cart
  const verifyCart = async () => {
    await expect(cart.cartItems).toHaveCount(3);
    for (const [i, name] of productNames.entries()) {
      await expect(cart.itemName(name)).toHaveText(name, { useInnerText: true });
      await expect(cart.itemPrice(name)).toHaveText(prices[i]);
      await expect(cart.itemQuantity(name)).toHaveText('1');
    }
  };
  await verifyCart();

  // Step 8-9: Refresh cart page and verify products remain
  await cart.reload();
  await expect(cart.title).toHaveText('Your Cart');
  await verifyCart();
});

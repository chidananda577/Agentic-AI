// Case: Jira QA-8
// Requirement: REQ-CART-003
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';

test('UC-QA-007-add-multiple-products', async ({ page }) => {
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

  // Steps 1-4
  await login.goto();
  await login.login(process.env.TEST_USER!, process.env.TEST_PASSWORD!);
  const prices: string[] = [];
  for (const name of productNames) {
    prices.push(await products.getPrice(name));
    await products.addToCart(name);
  }

  // Expected 1: badge displays 3
  await expect(products.cartBadge).toHaveText('3');

  // Step 6
  await products.openCart();

  // MEM: assert cart page title first
  await expect(cart.title).toHaveText('Your Cart');

  // Expected 2: name, price and quantity for each product
  const verifyCart = async () => {
    await expect(cart.cartItems).toHaveCount(3);
    for (const [i, name] of productNames.entries()) {
      await expect(cart.itemName(name)).toHaveText(name, { useInnerText: true });
      await expect(cart.itemPrice(name)).toHaveText(prices[i]);
      await expect(cart.itemQuantity(name)).toHaveText('1');
    }
  };
  await verifyCart();

  // Expected 3: products remain after refresh
  await cart.reload();
  await expect(cart.title).toHaveText('Your Cart');
  await verifyCart();
});

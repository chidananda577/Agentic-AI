// Case: Jira QA-6
// Requirement: REQ-CHECKOUT-001

import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OverviewPage } from '../pages/OverviewPage';

type TestFixtures = {
  loginPage: LoginPage;
  productsPage: ProductsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  overviewPage: OverviewPage;
};

const test = base.extend<TestFixtures>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await use(loginPage);
  },
  productsPage: async ({ page }, use) => {
    const productsPage = new ProductsPage(page);
    await use(productsPage);
  },
  cartPage: async ({ page }, use) => {
    const cartPage = new CartPage(page);
    await use(cartPage);
  },
  checkoutPage: async ({ page }, use) => {
    const checkoutPage = new CheckoutPage(page);
    await use(checkoutPage);
  },
  overviewPage: async ({ page }, use) => {
    const overviewPage = new OverviewPage(page);
    await use(overviewPage);
  },
});

test('UC-QA-005-checkout', async ({
  loginPage,
  productsPage,
  cartPage,
  checkoutPage,
  overviewPage,
  page,
}) => {
  // Setup: Login as standard_user
  await loginPage.goto();
  await loginPage.login(
    process.env.TEST_USER || 'standard_user',
    process.env.TEST_PASSWORD || 'secret_sauce'
  );
  await expect(page).toHaveURL(/inventory/);

  // Add "Sauce Labs Backpack" to the cart
  const productName = 'Sauce Labs Backpack';
  await productsPage.addToCart(productName);
  await expect(productsPage.cartBadge).toBeVisible();

  // Open cart and verify item is there
  await productsPage.openCart();
  await expect(page).toHaveURL(/cart/);
  await expect(cartPage.cartItem(productName)).toBeVisible();

  // Click Checkout button
  await cartPage.checkout();
  await expect(page).toHaveURL(/checkout-step-one/);

  // Fill in checkout information
  await checkoutPage.fillInformation('John', 'Doe', '12345');
  await checkoutPage.continueToOverview();
  await expect(page).toHaveURL(/checkout-step-two/);

  // Verify Overview page shows the product and total price
  await expect(overviewPage.title).toBeVisible();
  const itemElement = overviewPage.overviewItem(productName);
  await expect(itemElement).toBeVisible();
  await expect(overviewPage.totalLabel).toBeVisible();

  // Click Finish to complete checkout
  await overviewPage.finish();
  await expect(page).toHaveURL(/checkout-complete/);

  // Verify order completion message
  await expect(overviewPage.completeHeader).toBeVisible();

  // Verify cart badge is cleared
  await expect(overviewPage.cartBadge).toBeHidden();
});

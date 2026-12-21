// Case: Jira QA-6
// Requirement: REQ-CHECKOUT-001
import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

test('UC-QA-004-checkout', async ({ page }) => {
  const product = process.env.PRODUCT_NAME;
  const firstName = process.env.CHECKOUT_FIRST_NAME;
  const lastName = process.env.CHECKOUT_LAST_NAME;
  const zip = process.env.CHECKOUT_ZIP;
  if (!product || !firstName || !lastName || !zip) {
    throw new Error('PRODUCT_NAME, CHECKOUT_FIRST_NAME, CHECKOUT_LAST_NAME and CHECKOUT_ZIP env vars must be set');
  }
  const login = new LoginPage(page);
  const products = new ProductsPage(page);
  const cart = new CartPage(page);
  const checkout = new CheckoutPage(page);

  // Steps 1-3
  await login.goto();
  await login.login(process.env.TEST_USER!, process.env.TEST_PASSWORD!);
  await products.addToCart(product);
  await products.openCart();
  await expect(cart.title).toHaveText('Your Cart');
  await checkout.startCheckout();

  // Steps 4-5
  await checkout.fillInformation(firstName, lastName, zip);
  await checkout.continueToOverview();

  // Step 6 and expected 1: Overview shows selected item and total price
  await expect(checkout.title).toHaveText('Checkout: Overview');
  await expect(checkout.overviewItem(product)).toBeVisible();
  await expect(checkout.totalLabel).toContainText('Total: $');
  await checkout.finish();

  // Expected 2: success message and cart badge cleared
  await expect(checkout.completeHeader).toHaveText('Thank you for your order!');
  await expect(checkout.cartBadge).toHaveCount(0);
});

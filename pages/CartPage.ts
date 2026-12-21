import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly cartBadge: Locator;
  readonly checkoutButton: Locator;

  constructor(private readonly page: Page) {
    // CSS fallback: app uses data-test (not data-testid), so getByTestId finds nothing.
    // Cart title is a span with data-test="title" and no heading role.
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
    this.title = page.locator('[data-test="title"]');
    this.cartItems = page.locator('[data-test="inventory-item"]');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
  }

  cartItem(productName: string): Locator {
    return this.cartItems.filter({ hasText: productName });
  }

  removeButton(productName: string): Locator {
    return this.cartItem(productName).getByRole('button', { name: 'Remove' });
  }

  async removeItem(productName: string) {
    await this.removeButton(productName).click();
  }

  async reload() {
    await this.page.reload();
    await this.page.waitForLoadState('domcontentloaded');
  }

  // CSS fallback: data-test attributes (see constructor note)
  itemName(productName: string): Locator {
    return this.cartItem(productName).locator('[data-test="inventory-item-name"]');
  }

  itemPrice(productName: string): Locator {
    return this.cartItem(productName).locator('[data-test="inventory-item-price"]');
  }

  itemQuantity(productName: string): Locator {
    return this.cartItem(productName).locator('[data-test="item-quantity"]');
  }

  async checkout() {
    await this.checkoutButton.click();
  }

  async goto() {
    await this.page.goto(`${process.env.BASE_URL}/cart`);
    await this.page.waitForLoadState('domcontentloaded');
  }
}

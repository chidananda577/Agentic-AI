import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly title: Locator;
  readonly cartItems: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    // Cart title is a span with data-test="title" and no heading role
    this.title = page.getByTestId('title');
    this.cartItems = page.getByTestId('inventory-item');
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

  itemName(productName: string): Locator {
    return this.cartItem(productName).getByTestId('inventory-item-name');
  }

  itemPrice(productName: string): Locator {
    return this.cartItem(productName).getByTestId('inventory-item-price');
  }

  itemQuantity(productName: string): Locator {
    return this.cartItem(productName).getByTestId('item-quantity');
  }
}

import { Page, Locator } from '@playwright/test';

export class CartPage {
  readonly title: Locator;
  readonly cartItems: Locator;

  constructor(private readonly page: Page) {
    // Cart title is a span with data-test="title" and no heading role
    this.title = page.getByTestId('title');
    this.cartItems = page.getByTestId('inventory-item');
  }

  cartItem(productName: string): Locator {
    return this.cartItems.filter({ hasText: productName });
  }

  itemQuantity(productName: string): Locator {
    return this.cartItem(productName).getByTestId('item-quantity');
  }
}

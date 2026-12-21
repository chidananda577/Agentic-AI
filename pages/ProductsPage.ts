import { Page, Locator } from '@playwright/test';

export class ProductsPage {
  readonly title: Locator;
  readonly productList: Locator;
  readonly productItems: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    // CSS fallback: app uses data-test (not data-testid); title is a span with no heading role
    this.title = page.locator('[data-test="title"]');
    this.productList = page.locator('[data-test="inventory-list"]');
    this.productItems = this.productList.locator('[data-test="inventory-item"]');
    // CSS fallback: cart link has no accessible name (icon only); data-test attribute
    this.cartLink = page.locator('[data-test="shopping-cart-link"]');
    this.cartBadge = page.locator('[data-test="shopping-cart-badge"]');
  }

  productCard(productName: string): Locator {
    return this.productList.locator('[data-test="inventory-item"]').filter({ hasText: productName });
  }

  addToCartButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Remove' });
  }

  async getPrice(productName: string): Promise<string> {
    const price = this.productCard(productName).locator('[data-test="inventory-item-price"]');
    return (await price.textContent()) ?? '';
  }

  async addToCart(productName: string) {
    await this.addToCartButton(productName).click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}

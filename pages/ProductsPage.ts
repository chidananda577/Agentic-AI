import { Page, Locator } from '@playwright/test';

export class ProductsPage {
  readonly title: Locator;
  readonly productList: Locator;
  readonly cartBadge: Locator;
  readonly cartLink: Locator;

  constructor(private readonly page: Page) {
    // Products title is a span with data-test="title" and no heading role
    this.title = page.getByTestId('title');
    this.productList = page.getByTestId('inventory-list');
    // Cart link has no accessible name (icon only), so test id is the best option
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  productCard(productName: string): Locator {
    return this.productList.getByTestId('inventory-item').filter({ hasText: productName });
  }

  addToCartButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Add to cart' });
  }

  removeButton(productName: string): Locator {
    return this.productCard(productName).getByRole('button', { name: 'Remove' });
  }

  async getPrice(productName: string): Promise<string> {
    const price = this.productCard(productName).getByTestId('inventory-item-price');
    await price.waitFor();
    return (await price.textContent()) ?? '';
  }

  async addToCart(productName: string) {
    await this.addToCartButton(productName).click();
  }

  async openCart() {
    await this.cartLink.click();
  }
}

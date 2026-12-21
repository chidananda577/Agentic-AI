import { Page, Locator } from '@playwright/test';

export class OverviewPage {
  readonly title: Locator;
  readonly overviewItems: Locator;
  readonly totalLabel: Locator;
  readonly finishButton: Locator;
  readonly completeHeader: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    // Page title is plain text; use getByText as CSS fallback
    this.title = page.getByText('Checkout: Overview');
    this.overviewItems = page.getByTestId('inventory-item');
    // Total label shows "Total: $X.XX"; use getByText fallback
    this.totalLabel = page.getByText(/^Total:/);
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    // Completion header after finish: "Thank you for your order!" (plain text, no test ID)
    this.completeHeader = page.getByText('Thank you for your order!');
    // Cart badge (cleared after checkout)
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  overviewItem(productName: string): Locator {
    // On Overview page, items are displayed differently; use getByText fallback
    return this.page.getByText(productName);
  }

  async finish() {
    await this.finishButton.click();
  }
}

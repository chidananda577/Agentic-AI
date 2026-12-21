import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
  readonly title: Locator;
  readonly checkoutButton: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly continueButton: Locator;
  readonly finishButton: Locator;
  readonly overviewItems: Locator;
  readonly totalLabel: Locator;
  readonly completeHeader: Locator;
  readonly cartBadge: Locator;

  constructor(private readonly page: Page) {
    // Page titles are spans with data-test="title" and no heading role
    this.title = page.getByTestId('title');
    this.checkoutButton = page.getByRole('button', { name: 'Checkout' });
    this.firstName = page.getByPlaceholder('First Name');
    this.lastName = page.getByPlaceholder('Last Name');
    this.postalCode = page.getByPlaceholder('Zip/Postal Code');
    this.continueButton = page.getByRole('button', { name: 'Continue' });
    this.finishButton = page.getByRole('button', { name: 'Finish' });
    this.overviewItems = page.getByTestId('inventory-item');
    // Total label is a div with no role; test id is the best option
    this.totalLabel = page.getByTestId('total-label');
    this.completeHeader = page.getByTestId('complete-header');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  overviewItem(productName: string): Locator {
    return this.overviewItems.filter({ hasText: productName });
  }

  async startCheckout() {
    await this.checkoutButton.click();
  }

  async fillInformation(first: string, last: string, zip: string) {
    await this.firstName.fill(first);
    await this.lastName.fill(last);
    await this.postalCode.fill(zip);
  }

  async continueToOverview() {
    await this.continueButton.click();
  }

  async finish() {
    await this.finishButton.click();
  }
}

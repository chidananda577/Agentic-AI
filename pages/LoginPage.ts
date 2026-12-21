import { Page, Locator } from '@playwright/test';

export class LoginPage {
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;

  readonly errorMessage: Locator;

  constructor(private readonly page: Page) {
    this.errorMessage = page.getByText(/Epic sadface|locked out/i);
    this.username = page.getByPlaceholder('Username');
    this.password = page.getByPlaceholder('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
  }

  async goto() {
    await this.page.goto(`${process.env.BASE_URL}`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  async login(user: string, pass: string) {
    await this.username.fill(user);
    await this.password.fill(pass);
    await this.loginButton.click();
  }
}

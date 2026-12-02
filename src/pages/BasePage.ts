import { Locator, Page } from '@playwright/test';

/** Shared header and navigation for every logged-in page. */
export abstract class BasePage {
  readonly cartCount: Locator;
  readonly logoutButton: Locator;
  constructor(readonly page: Page) {
    this.cartCount = page.getByTestId('cart-count');
    this.logoutButton = page.getByRole('button', { name: 'Log out' });
  }
  abstract path: string;
  async open() { await this.page.goto(this.path); return this; }
  nav(name: 'Products' | 'Orders') { return this.page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }); }
  async logout() { await this.logoutButton.click(); await this.page.waitForURL('**/login'); }
}

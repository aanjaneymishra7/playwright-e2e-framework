import { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly path = '/login';
  readonly username: Locator; readonly password: Locator; readonly submit: Locator; readonly error: Locator;
  constructor(readonly page: Page) {
    this.username = page.getByLabel('Username');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Log in' });
    this.error = page.getByRole('alert');
  }
  async open() { await this.page.goto(this.path); return this; }
  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.submit.click();
  }
}

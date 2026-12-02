import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly path = '/products';
  readonly search: Locator; readonly sort: Locator; readonly cards: Locator; readonly status: Locator;
  constructor(page: Page) {
    super(page);
    this.search = page.getByLabel('Search');
    this.sort = page.getByLabel('Sort by');
    this.cards = page.getByTestId('product');
    this.status = page.getByRole('status');
  }
  card(name: string) { return this.cards.filter({ has: this.page.getByRole('heading', { name, exact: true }) }); }
  async add(name: string) { await this.card(name).getByRole('button', { name: 'Add to cart' }).click(); }
  async names() { return this.cards.getByRole('heading').allTextContents(); }
  /** Prices shown on the cards, converted from "₹2,499" to 2499. */
  async prices() { return (await this.cards.getByTestId('price').allTextContents()).map(t => Number(t.replace(/[^0-9]/g, ''))); }
}

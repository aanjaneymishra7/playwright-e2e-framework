import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

const money = (t: string | null) => (t === 'Free' ? 0 : Number((t || '').replace(/[^0-9]/g, '')));

export class CartPage extends BasePage {
  readonly path = '/cart';
  readonly rows: Locator; readonly empty: Locator; readonly checkout: Locator;
  constructor(page: Page) {
    super(page);
    this.rows = page.getByTestId('cart-row');
    this.empty = page.getByTestId('empty-cart');
    this.checkout = page.getByRole('button', { name: 'Checkout' });
  }
  row(name: string) { return this.rows.filter({ hasText: name }); }
  async remove(name: string) { await this.page.getByRole('button', { name: `Remove ${name}` }).click(); }
  async totals() {
    return {
      subtotal: money(await this.page.getByTestId('subtotal').textContent()),
      shipping: money(await this.page.getByTestId('shipping').textContent()),
      total: money(await this.page.getByTestId('total').textContent()),
    };
  }
}

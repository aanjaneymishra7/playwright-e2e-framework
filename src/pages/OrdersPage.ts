import { Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class OrdersPage extends BasePage {
  readonly path = '/orders';
  constructor(page: Page) { super(page); }
  row(id: number | string) { return this.page.locator(`[data-testid="order-row"][data-id="${id}"]`); }
}

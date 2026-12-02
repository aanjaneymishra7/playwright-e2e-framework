import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly path = '/checkout';
  readonly fullName: Locator; readonly address: Locator; readonly pincode: Locator; readonly placeOrder: Locator;
  readonly orderId: Locator; readonly orderTotal: Locator; readonly formError: Locator;
  constructor(page: Page) {
    super(page);
    this.fullName = page.getByLabel('Full name');
    this.address = page.getByLabel('Address');
    this.pincode = page.getByLabel('PIN code');
    this.placeOrder = page.getByRole('button', { name: 'Place order' });
    this.orderId = page.getByTestId('order-id');
    this.orderTotal = page.getByTestId('order-total');
    this.formError = page.getByRole('alert');
  }
  fieldError(field: 'fullName' | 'address' | 'pincode') { return this.page.locator(`[data-error="${field}"]`); }
  async fill(d: { fullName: string; address: string; pincode: string }) {
    await this.fullName.fill(d.fullName); await this.address.fill(d.address); await this.pincode.fill(d.pincode);
  }
}

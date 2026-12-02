import { test, expect } from '../../src/fixtures/test';
import { BAD_ADDRESSES, GOOD_ADDRESS } from '../../src/data/users';

test.describe('Checkout', () => {
  test.beforeEach(async ({ loggedIn, userApi }) => { await userApi.addToCart(3, 1); });

  for (const [title, data, field] of BAD_ADDRESSES) {
    test(`shows a field error: ${title}`, async ({ checkoutPage }) => {
      await checkoutPage.open();
      await checkoutPage.fill(data);
      await checkoutPage.placeOrder.click();
      await expect(checkoutPage.fieldError(field)).not.toBeEmpty();
      await expect(checkoutPage.orderId).toBeHidden();
    });
  }

  test('a valid order is placed and confirmed @smoke', async ({ checkoutPage, userApi }) => {
    await checkoutPage.open();
    await checkoutPage.fill(GOOD_ADDRESS);
    await checkoutPage.placeOrder.click();
    await expect(checkoutPage.orderId).toHaveText(/^\d{4}$/);
    await expect(checkoutPage.orderTotal).toHaveText('₹3,999');
    await expect(checkoutPage.cartCount).toHaveText('0');
    const cart = await (await userApi.cart()).json();
    expect(cart.items).toHaveLength(0);
  });
});

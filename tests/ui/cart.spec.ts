import { test, expect } from '../../src/fixtures/test';

test.describe('Cart', () => {
  test('totals add up, with ₹99 shipping below ₹3,000 and free shipping above', async ({ loggedIn, userApi, cartPage }) => {
    await userApi.addToCart(2, 2);                      // 2 × ₹699 = ₹1,398 → shipping ₹99
    await cartPage.open();
    expect(await cartPage.totals()).toEqual({ subtotal: 1398, shipping: 99, total: 1497 });

    await userApi.addToCart(1, 1);                      // + ₹2,499 = ₹3,897 → free shipping
    await cartPage.page.reload();
    expect(await cartPage.totals()).toEqual({ subtotal: 3897, shipping: 0, total: 3897 });
    await expect(cartPage.row('Steel Water Bottle').getByTestId('qty')).toHaveText('2');
  });

  test('removing the last item shows the empty state', async ({ loggedIn, userApi, cartPage }) => {
    await userApi.addToCart(6, 1);
    await cartPage.open();
    await expect(cartPage.rows).toHaveCount(1);
    await cartPage.remove('Headlamp');
    await expect(cartPage.empty).toHaveText('Your cart is empty.');
  });
});

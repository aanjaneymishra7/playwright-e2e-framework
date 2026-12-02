import { test, expect } from '../../src/fixtures/test';
import { GOOD_ADDRESS } from '../../src/data/users';

test('full journey: browse, add to cart, check out, see it in order history @smoke', async ({ loggedIn, productsPage, cartPage, checkoutPage, ordersPage, userApi, page }) => {
  await productsPage.open();
  await productsPage.add('Trail Backpack');
  await productsPage.add('Wool Socks (3 pack)');
  await expect(productsPage.cartCount).toHaveText('2');

  await cartPage.open();
  expect(await cartPage.totals()).toEqual({ subtotal: 2998, shipping: 99, total: 3097 });
  await cartPage.checkout.click();
  await expect(page).toHaveURL(/\/checkout$/);

  await checkoutPage.fill(GOOD_ADDRESS);
  await checkoutPage.placeOrder.click();
  await expect(checkoutPage.orderId).toHaveText(/^\d{4}$/);   // wait for the confirmation before reading it
  const orderId = Number(await checkoutPage.orderId.textContent());
  expect(orderId).toBeGreaterThan(1000);

  // The UI and the API agree on the order
  const order = await (await userApi.order(orderId)).json();
  expect(order).toMatchObject({ id: orderId, total: 3097, status: 'placed', pincode: GOOD_ADDRESS.pincode });

  await ordersPage.open();
  await expect(ordersPage.row(orderId)).toContainText('Trail Backpack × 1');
  await expect(ordersPage.row(orderId)).toContainText('₹3,097');
});

test('stock is reserved by an order: the last unit cannot be sold twice', async ({ loggedIn, userApi, productsPage }) => {
  await userApi.addToCart(3, 5);                         // all 5 pairs of Running Shoes
  expect((await userApi.placeOrder(GOOD_ADDRESS)).status()).toBe(201);
  await productsPage.open();
  await expect(productsPage.card('Running Shoes').getByRole('button')).toBeDisabled();
});

import { test, expect } from '../../src/fixtures/test';
import { ShopApi, expectSchema } from '../../src/api/client';
import { USERS, GOOD_ADDRESS } from '../../src/data/users';

test.describe('API: cart and orders', () => {
  test('cart validates quantity and stock', async ({ userApi }) => {
    for (const qty of [0, 11, 1.5, -2]) expect((await userApi.addToCart(1, qty as number)).status(), `qty ${qty}`).toBe(400);
    expect((await userApi.addToCart(999, 1)).status()).toBe(404);
    expect((await userApi.addToCart(4, 1)).status(), 'out of stock').toBe(409);
    expect((await userApi.addToCart(3, 5)).status()).toBe(201);
    const over = await userApi.addToCart(3, 1);
    expect(over.status(), 'cart can not exceed stock').toBe(409);
    expect((await over.json()).message).toBe('Only 5 left.');
  });

  test('cart response matches the schema and does the maths', async ({ userApi }) => {
    const res = await userApi.addToCart(5, 3);
    const cart = await res.json();
    expectSchema(cart, 'cart');
    expect(cart).toMatchObject({ subtotal: 1497, shipping: 99, total: 1596 });
  });

  test('order validation returns 422 with a message for every bad field', async ({ userApi }) => {
    await userApi.addToCart(1, 1);
    const res = await userApi.placeOrder({ fullName: '', address: 'x', pincode: '000000' });
    expect(res.status()).toBe(422);
    const body = await res.json();
    expectSchema(body, 'error');
    expect(Object.keys(body.errors).sort()).toEqual(['address', 'fullName', 'pincode']);
  });

  test('an empty cart cannot be ordered', async ({ userApi }) => {
    const res = await userApi.placeOrder(GOOD_ADDRESS);
    expect(res.status()).toBe(409);
    expect((await res.json()).error).toBe('empty_cart');
  });

  test('a placed order matches the schema, empties the cart and reduces stock', async ({ userApi, api }) => {
    await userApi.addToCart(6, 2);
    const res = await userApi.placeOrder(GOOD_ADDRESS);
    expect(res.status()).toBe(201);
    const order = await res.json();
    expectSchema(order, 'order');
    expect(order.total).toBe(2697);                    // 2 × ₹1,299 + ₹99 shipping (under ₹3,000)
    expect((await (await userApi.cart()).json()).items).toEqual([]);
    expect((await (await api.product(6)).json()).stock).toBe(6);
  });

  test('a user can never read another user\'s order (no IDOR)', async ({ userApi, playwright, baseURL }) => {
    await userApi.addToCart(2, 1);
    const order = await (await userApi.placeOrder(GOOD_ADDRESS)).json();

    const other = await playwright.request.newContext({ baseURL });
    const second = new ShopApi(other);
    expect((await second.login(USERS.second.username, USERS.second.password)).ok()).toBe(true);
    const res = await second.order(order.id);
    expect(res.status()).toBe(404);
    expect((await (await second.orders()).json()).orders).toEqual([]);
    await other.dispose();
  });
});

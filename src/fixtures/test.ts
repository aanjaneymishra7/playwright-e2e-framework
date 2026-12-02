import { test as base, expect } from '@playwright/test';
import { ShopApi } from '../api/client';
import { USERS } from '../data/users';
import { LoginPage } from '../pages/LoginPage';
import { ProductsPage } from '../pages/ProductsPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrdersPage } from '../pages/OrdersPage';

type Fixtures = {
  api: ShopApi;                 // API client, already reset to a clean shop
  userApi: ShopApi;             // API client logged in as the standard user
  loggedIn: void;               // browser context already logged in (via API, not the UI: fast and stable)
  loginPage: LoginPage; productsPage: ProductsPage; cartPage: CartPage; checkoutPage: CheckoutPage; ordersPage: OrdersPage;
};

export const test = base.extend<Fixtures>({
  api: async ({ request }, use) => {
    const api = new ShopApi(request);
    expect((await api.reset()).status(), 'test reset endpoint (TEST_MODE=1)').toBe(204);   // every test starts from seed data
    await use(api);
  },
  userApi: async ({ api }, use) => {
    expect((await api.login(USERS.standard.username, USERS.standard.password)).ok()).toBe(true);
    await use(api);
  },
  loggedIn: async ({ userApi, context, baseURL }, use) => {
    await context.addCookies([{ name: 'sid', value: userApi.token!, url: baseURL! }]);
    await use();
  },
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  ordersPage: async ({ page }, use) => use(new OrdersPage(page)),
});
export { expect };

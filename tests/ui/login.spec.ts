import { test, expect } from '../../src/fixtures/test';
import { USERS, INVALID_LOGINS } from '../../src/data/users';

test.describe('Login', () => {
  test('a valid user lands on the products page @smoke', async ({ api, loginPage, productsPage, page }) => {
    await loginPage.open();
    await loginPage.login(USERS.standard.username, USERS.standard.password);
    await expect(page).toHaveURL(/\/products$/);
    await expect(productsPage.cards).toHaveCount(6);
  });

  for (const [title, username, password, message] of INVALID_LOGINS) {
    test(`is refused: ${title}`, async ({ api, loginPage, page }) => {
      await loginPage.open();
      await loginPage.login(username, password);
      await expect(loginPage.error).toHaveText(message);
      await expect(page).toHaveURL(/\/login$/);
    });
  }

  test('logging out ends the session, and protected pages send you back to login', async ({ loggedIn, productsPage, page }) => {
    await productsPage.open();
    await productsPage.logout();
    await page.goto('/cart');
    await expect(page).toHaveURL(/\/login$/);
  });
});

import { test, expect } from '../../src/fixtures/test';

test.describe('Product catalog', () => {
  test.beforeEach(async ({ loggedIn, productsPage }) => { await productsPage.open(); });

  test('search narrows the list as you type', async ({ productsPage }) => {
    await productsPage.search.fill('shoe');
    await expect(productsPage.cards).toHaveCount(1);
    await expect(productsPage.cards.first()).toContainText('Running Shoes');
    await productsPage.search.fill('zzz-no-match');
    await expect(productsPage.page.getByText('No products match your search.')).toBeVisible();
  });

  for (const [option, compare] of [['price_asc', (a: number, b: number) => a - b], ['price_desc', (a: number, b: number) => b - a]] as const) {
    test(`sorting by ${option} orders the prices correctly`, async ({ productsPage }) => {
      await productsPage.sort.selectOption(option);
      await expect(async () => {
        const prices = await productsPage.prices();
        expect(prices).toEqual([...prices].sort(compare));
        expect(prices).toHaveLength(6);
      }).toPass();
    });
  }

  test('an out-of-stock product cannot be added', async ({ productsPage }) => {
    await expect(productsPage.card('Rain Jacket').getByRole('button')).toBeDisabled();
    await expect(productsPage.card('Rain Jacket').getByRole('button')).toHaveText('Out of stock');
  });

  test('adding items updates the cart badge @smoke', async ({ productsPage }) => {
    await productsPage.add('Headlamp');
    await expect(productsPage.status).toHaveText('Added to cart.');
    await productsPage.add('Headlamp');
    await expect(productsPage.cartCount).toHaveText('2');
  });
});

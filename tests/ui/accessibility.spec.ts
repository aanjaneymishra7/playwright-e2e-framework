import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '../../src/fixtures/test';

const PAGES = ['/products', '/cart', '/checkout', '/orders'];

test.describe('Accessibility (WCAG 2.1 A/AA via axe-core)', () => {
  test('the login page has no serious or critical violations', async ({ page }) => {
    await page.goto('/login');
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const bad = results.violations.filter(v => ['serious', 'critical'].includes(v.impact || ''));
    expect(bad.map(v => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });

  for (const path of PAGES) {
    test(`${path} has no serious or critical violations`, async ({ loggedIn, userApi, page }) => {
      await userApi.addToCart(2, 1);
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const bad = results.violations.filter(v => ['serious', 'critical'].includes(v.impact || ''));
      expect(bad.map(v => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
    });
  }
});

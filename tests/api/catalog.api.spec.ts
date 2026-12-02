import { test, expect } from '../../src/fixtures/test';
import { expectSchema } from '../../src/api/client';

test.describe('API: product catalog', () => {
  test('lists all products matching the schema', async ({ api }) => {
    const res = await api.products();
    expect(res.status()).toBe(200);
    const body = await res.json();
    expectSchema(body, 'productList');
    expect(body.count).toBe(6);
    expect(body.products.map((p: any) => p.name)).toEqual([...body.products.map((p: any) => p.name)].sort((a: string, b: string) => a.localeCompare(b)));
  });

  test('search is case-insensitive and can return nothing', async ({ api }) => {
    expect((await (await api.products({ q: 'BOTTLE' })).json()).products.map((p: any) => p.id)).toEqual([2]);
    expect((await (await api.products({ q: 'unicorn' })).json()).count).toBe(0);
  });

  test('sort by price works both ways and rejects unknown values', async ({ api }) => {
    const asc = (await (await api.products({ sort: 'price_asc' })).json()).products.map((p: any) => p.price);
    const desc = (await (await api.products({ sort: 'price_desc' })).json()).products.map((p: any) => p.price);
    expect(asc).toEqual([...asc].sort((a, b) => a - b));
    expect(desc).toEqual([...asc].reverse());
    const bad = await api.products({ sort: 'DROP TABLE' });
    expect(bad.status()).toBe(400);
  });

  test('single product, and 404 for unknown or malformed ids', async ({ api }) => {
    const p = await api.product(4);
    expect(p.status()).toBe(200);
    expectSchema(await p.json(), 'product');
    expect(await p.json()).toMatchObject({ name: 'Rain Jacket', inStock: false, stock: 0 });
    for (const id of [999, 0, -1, 'abc']) expect((await api.product(id)).status(), `id ${id}`).toBe(404);
  });

  test('unknown API routes return a JSON 404', async ({ request, api }) => {
    const res = await request.get('/api/nope');
    expect(res.status()).toBe(404);
    expectSchema(await res.json(), 'error');
  });
});

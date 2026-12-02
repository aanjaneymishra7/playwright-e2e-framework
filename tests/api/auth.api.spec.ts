import { test, expect } from '../../src/fixtures/test';
import { expectSchema } from '../../src/api/client';
import { USERS } from '../../src/data/users';

test.describe('API: authentication', () => {
  test('valid login returns a token and sets an HttpOnly session cookie', async ({ api }) => {
    const res = await api.login(USERS.standard.username, USERS.standard.password);
    expect(res.status()).toBe(200);
    expect((await res.json()).token).toMatch(/^[a-f0-9]{32}$/);
    expect(res.headers()['set-cookie']).toMatch(/sid=[a-f0-9]{32}; Path=\/; HttpOnly; SameSite=Lax/);
  });

  for (const [title, body, status, error] of [
    ['wrong password', { username: 'standard_user', password: 'nope' }, 401, 'invalid_credentials'],
    ['locked user', { username: 'locked_user', password: 'Secret#123' }, 403, 'locked'],
    ['missing fields', {}, 400, 'bad_request'],
    ['wrong types', { username: 123, password: ['x'] }, 400, 'bad_request'],
  ] as const) {
    test(`login is refused: ${title}`, async ({ request, api }) => {
      const res = await request.post('/api/login', { data: body });
      expect(res.status()).toBe(status);
      const json = await res.json();
      expectSchema(json, 'error');
      expect(json.error).toBe(error);
    });
  }

  test('protected endpoints return 401 without a session', async ({ request, api }) => {
    for (const [method, url] of [['get', '/api/cart'], ['post', '/api/cart'], ['get', '/api/orders'], ['post', '/api/orders']] as const) {
      const res = await request[method](url, { data: method === 'post' ? {} : undefined });
      expect(res.status(), `${method.toUpperCase()} ${url}`).toBe(401);
    }
  });

  test('a logged-out token stops working', async ({ request, userApi }) => {
    const headers = { authorization: `Bearer ${userApi.token}` };
    expect((await request.post('/api/logout', { headers })).status()).toBe(204);
    expect((await request.get('/api/cart', { headers })).status()).toBe(401);
  });
});

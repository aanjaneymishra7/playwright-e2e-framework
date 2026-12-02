import { APIRequestContext, APIResponse, expect } from '@playwright/test';
import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { schemas } from './schemas';

const ajv = new Ajv({ allErrors: true, strict: false });
addFormats(ajv);
const validators = Object.fromEntries(Object.entries(schemas).map(([k, s]) => [k, ajv.compile(s as object)]));

/** Asserts a JSON body matches one of the schemas, with a readable failure message. */
export function expectSchema(body: unknown, name: keyof typeof schemas) {
  const v = validators[name];
  expect(v(body), `response does not match schema "${name}": ${ajv.errorsText(v.errors)}`).toBe(true);
}

/** Typed client for the ShopLite REST API. Used by API tests and to set up UI tests quickly. */
export class ShopApi {
  token?: string;
  constructor(private request: APIRequestContext) {}

  private headers(): Record<string, string> { return this.token ? { authorization: `Bearer ${this.token}` } : {}; }

  async login(username: string, password: string): Promise<APIResponse> {
    const res = await this.request.post('/api/login', { data: { username, password } });
    if (res.ok()) this.token = (await res.json()).token;
    return res;
  }
  products(params: Record<string, string> = {}) { return this.request.get('/api/products', { params }); }
  product(id: number | string) { return this.request.get(`/api/products/${id}`); }
  cart() { return this.request.get('/api/cart', { headers: this.headers() }); }
  addToCart(productId: number, qty = 1) { return this.request.post('/api/cart', { data: { productId, qty }, headers: this.headers() }); }
  removeFromCart(productId: number) { return this.request.delete(`/api/cart/${productId}`, { headers: this.headers() }); }
  placeOrder(data: { fullName: string; address: string; pincode: string }) { return this.request.post('/api/orders', { data, headers: this.headers() }); }
  orders() { return this.request.get('/api/orders', { headers: this.headers() }); }
  order(id: number) { return this.request.get(`/api/orders/${id}`, { headers: this.headers() }); }
  reset() { return this.request.post('/api/test/reset'); }
}

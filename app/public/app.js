// Tiny shared helpers for the ShopLite pages.
const rupees = p => '₹' + (p / 1).toLocaleString('en-IN');
async function api(method, url, body) {
  const r = await fetch(url, { method, headers: body ? { 'content-type': 'application/json' } : {}, body: body ? JSON.stringify(body) : undefined, credentials: 'same-origin' });
  const data = r.status === 204 ? null : await r.json();
  if (r.status === 401 && !location.pathname.startsWith('/login')) location.href = '/login';
  return { ok: r.ok, status: r.status, data };
}
function header() {
  document.body.insertAdjacentHTML('afterbegin', `<header><a href="/products" class="brand">ShopLite</a>
  <nav aria-label="Main"><a href="/products">Products</a><a href="/cart" data-testid="cart-link">Cart <span data-testid="cart-count">0</span></a><a href="/orders">Orders</a>
  <button type="button" id="logout">Log out</button></nav></header>`);
  document.getElementById('logout').onclick = async () => { await api('POST', '/api/logout'); location.href = '/login'; };
  api('GET', '/api/cart').then(r => { if (r.ok) document.querySelector('[data-testid=cart-count]').textContent = r.data.items.reduce((s, i) => s + i.qty, 0); });
}

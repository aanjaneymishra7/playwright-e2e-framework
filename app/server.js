// ShopLite: a small demo shop used as the system under test.
// Run: node app/server.js  (PORT=3000 by default). TEST_MODE=1 enables POST /api/test/reset.
const express = require('express');
const crypto = require('crypto');
const path = require('path');

const USERS = {
  standard_user: { password: 'Secret#123', name: 'Standard User', locked: false },
  locked_user: { password: 'Secret#123', name: 'Locked User', locked: true },
  second_user: { password: 'Secret#456', name: 'Second User', locked: false },
};
const PRODUCTS = [
  { id: 1, name: 'Trail Backpack', price: 2499, category: 'bags', stock: 12 },
  { id: 2, name: 'Steel Water Bottle', price: 699, category: 'accessories', stock: 40 },
  { id: 3, name: 'Running Shoes', price: 3999, category: 'footwear', stock: 5 },
  { id: 4, name: 'Rain Jacket', price: 2999, category: 'clothing', stock: 0 },
  { id: 5, name: 'Wool Socks (3 pack)', price: 499, category: 'clothing', stock: 100 },
  { id: 6, name: 'Headlamp', price: 1299, category: 'accessories', stock: 8 },
];

let sessions, carts, orders, nextOrder;
function reset() { sessions = new Map(); carts = new Map(); orders = []; nextOrder = 1001; PRODUCTS.forEach(p => (p.stockNow = p.stock)); }
reset();

const app = express();
app.use(express.json({ limit: '20kb' }));

const tokenOf = req => (req.get('authorization') || '').replace(/^Bearer /, '') || (req.get('cookie') || '').match(/(?:^|; )sid=([a-f0-9]+)/)?.[1];
function auth(req, res, next) {
  const user = sessions.get(tokenOf(req));
  if (!user) return res.status(401).json({ error: 'unauthorized', message: 'Log in first.' });
  req.user = user; next();
}
const view = p => ({ id: p.id, name: p.name, price: p.price, category: p.category, inStock: p.stockNow > 0, stock: p.stockNow });
const cartOf = u => carts.get(u) || carts.set(u, new Map()).get(u);
function cartView(u) {
  const items = [...cartOf(u)].map(([id, qty]) => { const p = PRODUCTS.find(x => x.id === id); return { productId: id, name: p.name, price: p.price, qty, lineTotal: p.price * qty }; });
  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const shipping = subtotal === 0 || subtotal >= 3000 ? 0 : 99;
  return { items, subtotal, shipping, total: subtotal + shipping };
}

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== 'string' || typeof password !== 'string' || !username || !password)
    return res.status(400).json({ error: 'bad_request', message: 'Username and password are required.' });
  const u = USERS[username];
  if (!u || u.password !== password) return res.status(401).json({ error: 'invalid_credentials', message: 'Username and password do not match.' });
  if (u.locked) return res.status(403).json({ error: 'locked', message: 'This account is locked.' });
  const token = crypto.randomBytes(16).toString('hex');
  sessions.set(token, username);
  res.set('set-cookie', `sid=${token}; Path=/; HttpOnly; SameSite=Lax`);
  res.json({ token, user: { username, name: u.name } });
});
app.post('/api/logout', auth, (req, res) => { sessions.delete(tokenOf(req)); res.set('set-cookie', 'sid=; Path=/; Max-Age=0'); res.status(204).end(); });

app.get('/api/products', (req, res) => {
  const q = String(req.query.q || '').toLowerCase().trim();
  const sort = String(req.query.sort || 'name');
  if (!['name', 'price_asc', 'price_desc'].includes(sort)) return res.status(400).json({ error: 'bad_request', message: 'sort must be name, price_asc or price_desc.' });
  let list = PRODUCTS.filter(p => !q || p.name.toLowerCase().includes(q)).map(view);
  list.sort(sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : sort === 'price_asc' ? (a, b) => a.price - b.price : (a, b) => b.price - a.price);
  res.json({ products: list, count: list.length });
});
app.get('/api/products/:id', (req, res) => {
  const p = PRODUCTS.find(x => x.id === Number(req.params.id));
  if (!p) return res.status(404).json({ error: 'not_found', message: 'No such product.' });
  res.json(view(p));
});

app.get('/api/cart', auth, (req, res) => res.json(cartView(req.user)));
app.post('/api/cart', auth, (req, res) => {
  const { productId, qty = 1 } = req.body || {};
  const p = PRODUCTS.find(x => x.id === productId);
  if (!p) return res.status(404).json({ error: 'not_found', message: 'No such product.' });
  if (!Number.isInteger(qty) || qty < 1 || qty > 10) return res.status(400).json({ error: 'bad_request', message: 'qty must be 1-10.' });
  const cart = cartOf(req.user); const want = (cart.get(p.id) || 0) + qty;
  if (want > p.stockNow) return res.status(409).json({ error: 'out_of_stock', message: `Only ${p.stockNow} left.` });
  cart.set(p.id, want); res.status(201).json(cartView(req.user));
});
app.delete('/api/cart/:productId', auth, (req, res) => { cartOf(req.user).delete(Number(req.params.productId)); res.json(cartView(req.user)); });

app.post('/api/orders', auth, (req, res) => {
  const { fullName, address, pincode } = req.body || {};
  const errors = {};
  if (typeof fullName !== 'string' || fullName.trim().length < 2) errors.fullName = 'Enter your full name.';
  if (typeof address !== 'string' || address.trim().length < 5) errors.address = 'Enter a delivery address.';
  if (typeof pincode !== 'string' || !/^[1-9][0-9]{5}$/.test(pincode)) errors.pincode = 'Enter a valid 6-digit PIN code.';
  if (Object.keys(errors).length) return res.status(422).json({ error: 'validation', errors });
  const cart = cartView(req.user);
  if (!cart.items.length) return res.status(409).json({ error: 'empty_cart', message: 'Your cart is empty.' });
  for (const i of cart.items) { const p = PRODUCTS.find(x => x.id === i.productId); if (i.qty > p.stockNow) return res.status(409).json({ error: 'out_of_stock', message: `${p.name}: only ${p.stockNow} left.` }); }
  for (const i of cart.items) PRODUCTS.find(x => x.id === i.productId).stockNow -= i.qty;
  const order = { id: nextOrder++, user: req.user, items: cart.items, total: cart.total, fullName: fullName.trim(), address: address.trim(), pincode, status: 'placed', createdAt: new Date().toISOString() };
  orders.push(order); carts.delete(req.user);
  const { user, ...pub } = order; res.status(201).json(pub);
});
app.get('/api/orders', auth, (req, res) => res.json({ orders: orders.filter(o => o.user === req.user).map(({ user, ...o }) => o) }));
app.get('/api/orders/:id', auth, (req, res) => {
  const o = orders.find(x => x.id === Number(req.params.id));
  if (!o || o.user !== req.user) return res.status(404).json({ error: 'not_found', message: 'No such order.' });   // never reveal other users' orders
  const { user, ...pub } = o; res.json(pub);
});

if (process.env.TEST_MODE === '1') app.post('/api/test/reset', (req, res) => { reset(); res.status(204).end(); });
app.get('/health', (req, res) => res.json({ ok: true }));
app.use(express.static(path.join(__dirname, 'public'), { extensions: ['html'] }));
app.use('/api', (req, res) => res.status(404).json({ error: 'not_found', message: 'No such endpoint.' }));

const port = Number(process.env.PORT || 3000);
if (require.main === module) app.listen(port, () => console.log(`ShopLite on http://localhost:${port}`));
module.exports = app;

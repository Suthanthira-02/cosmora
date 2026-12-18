const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const Product = require('./models/Product');
const fallbackProducts = require('./products.json');
const site = require('./data/site.json');
const { filterProducts } = require('./lib/filter');
const { db, save } = require('./lib/store');
const { makeUser, checkPassword, sign, publicUser, optionalAuth, requireAuth } = require('./lib/auth');

const app = express();
app.use(cors());
app.use(express.json());
app.use(optionalAuth);

let isMongoConnected = false;
if (process.env.MONGO_URI) {
  mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 4000 })
    .then(() => { isMongoConnected = true; console.log('Connected to MongoDB'); })
    .catch((err) => console.warn('MongoDB unavailable, using JSON catalog:', err.message));
} else {
  console.log('No MONGO_URI set, running with JSON catalog');
}

async function catalog() {
  if (isMongoConnected) {
    const rows = await Product.find().lean();
    if (rows.length) return rows;
  }
  return fallbackProducts;
}

app.get('/', (_req, res) => res.json({ store: 'COSMORA API', status: 'running', database: isMongoConnected ? 'MongoDB' : 'Local JSON', products: fallbackProducts.length }));

// ---------- catalog ----------
// ?category=Tech &sub=Power+Banks &collection=loop &tag=bestseller|new|trending|style|tech|apple
// &search= &sort=featured|price-asc|price-desc|rating|discount|newest &minPrice= &maxPrice= &limit=
app.get('/api/products', async (req, res) => {
  try { res.json(filterProducts(await catalog(), req.query)); } catch (e) { res.status(500).json({ error: e.message }); }
});
app.get('/api/products/:slug', async (req, res) => {
  const all = await catalog();
  const p = all.find((x) => x.slug === req.params.slug || x._id === req.params.slug || x.pid === req.params.slug);
  if (!p) return res.status(404).json({ error: 'Product not found' });
  const related = all.filter((x) => x._id !== p._id && x.subCategory === p.subCategory).slice(0, 8);
  res.json({ ...p, related });
});
app.get('/api/site', (_req, res) => res.json(site));

// ---------- auth ----------
app.post('/api/auth/register', (req, res) => {
  const { name, email, phone, password } = req.body || {};
  if (!name || !email || !password || password.length < 6) return res.status(400).json({ error: 'Name, email and a password of 6+ characters are required' });
  if (db.users.some((u) => u.email === email.toLowerCase())) return res.status(409).json({ error: 'An account with this email already exists' });
  const user = makeUser({ name, email, phone, password });
  db.users.push(user); save();
  res.json({ token: sign(user), user: publicUser(user) });
});
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = db.users.find((u) => u.email === String(email || '').toLowerCase());
  if (!user || !checkPassword(user, String(password || ''))) return res.status(401).json({ error: 'Incorrect email or password' });
  res.json({ token: sign(user), user: publicUser(user) });
});

// ---------- account (profile, addresses, wishlist, orders) ----------
app.get('/api/account', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user), orders: db.orders.filter((o) => o.userId === req.user.id).reverse() });
});
app.put('/api/account', requireAuth, (req, res) => {
  const { name, phone, gender, dob } = req.body || {};
  Object.assign(req.user, { name: name ?? req.user.name, phone: phone ?? req.user.phone, gender: gender ?? req.user.gender, dob: dob ?? req.user.dob });
  save(); res.json({ user: publicUser(req.user) });
});
app.post('/api/account/addresses', requireAuth, (req, res) => {
  const a = { id: 'a_' + Date.now().toString(36), ...req.body };
  req.user.addresses.push(a); save(); res.json({ user: publicUser(req.user) });
});
app.delete('/api/account/addresses/:id', requireAuth, (req, res) => {
  req.user.addresses = req.user.addresses.filter((a) => a.id !== req.params.id); save(); res.json({ user: publicUser(req.user) });
});
app.put('/api/account/wishlist/:pid', requireAuth, (req, res) => {
  const w = req.user.wishlist; const i = w.indexOf(req.params.pid);
  if (i >= 0) w.splice(i, 1); else w.push(req.params.pid);
  save(); res.json({ user: publicUser(req.user) });
});

// ---------- checkout (dummy gateway) ----------
app.post('/api/checkout', (req, res) => {
  const { customer, items, total, paymentMethod, address } = req.body || {};
  if (!items || items.length === 0) return res.status(400).json({ error: 'Cart is empty' });
  const orderId = `CSM-${Math.floor(100000 + Math.random() * 900000)}`;
  const order = {
    id: orderId, userId: req.user?.id || null, date: new Date().toISOString(), status: 'Confirmed',
    paymentMethod: paymentMethod || 'UPI', total, customer: customer || {}, address: address || customer?.address || '',
    items: items.map((i) => ({ _id: i._id, name: i.name, image: i.image, price: i.price, qty: i.qty, color: i.color })),
  };
  db.orders.push(order); save();
  res.json({ success: true, orderId, order, message: `Thank you! Your COSMORA dummy order ${orderId} has been confirmed.` });
});

// ---------- misc forms ----------
app.post('/api/corporate-enquiry', (req, res) => {
  const { name, email, company, quantity } = req.body || {};
  if (!name || !email || !company) return res.status(400).json({ error: 'Name, company email and company name are required' });
  db.enquiries.push({ ...req.body, date: new Date().toISOString() }); save();
  res.json({ success: true, message: `Thanks ${name}! Our corporate gifting team will reach out about your ${quantity || ''} order.` });
});
app.post('/api/newsletter', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(400).json({ error: 'Email required' });
  if (!db.subscribers.includes(email)) { db.subscribers.push(email); save(); }
  res.json({ success: true });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`COSMORA Server running on http://localhost:${PORT}`));

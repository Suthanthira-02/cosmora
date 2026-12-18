// REST client with an offline localStorage fallback so account/checkout also work
// when only the frontend is running (demo mode).
const API_URL = import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:5000' : '');
export const getToken = () => { try { return localStorage.getItem('cosmora_token') || ''; } catch { return ''; } };
export const setToken = (t) => { try { t ? localStorage.setItem('cosmora_token', t) : localStorage.removeItem('cosmora_token'); } catch {} };

const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const pub = ({ password, ...u }) => u;

function local(method, path, body) {
  const users = ls('cosmora_users', []);
  const orders = ls('cosmora_orders', []);
  const me = users.find((u) => u.id === getToken().replace('local:', ''));
  const need = () => { if (!me) throw new Error('Please log in'); return me; };
  const persist = () => lsSet('cosmora_users', users);
  if (path === '/api/auth/register') {
    if (!body.name || !body.email || (body.password || '').length < 6) throw new Error('Name, email and a password of 6+ characters are required');
    if (users.some((u) => u.email === body.email.toLowerCase())) throw new Error('An account with this email already exists');
    const u = { id: 'u_' + Date.now().toString(36), name: body.name, email: body.email.toLowerCase(), phone: body.phone || '', gender: '', dob: '', password: body.password, addresses: [], wishlist: [], createdAt: new Date().toISOString() };
    users.push(u); persist(); return { token: 'local:' + u.id, user: pub(u) };
  }
  if (path === '/api/auth/login') {
    const u = users.find((x) => x.email === String(body.email || '').toLowerCase() && x.password === body.password);
    if (!u) throw new Error('Incorrect email or password');
    return { token: 'local:' + u.id, user: pub(u) };
  }
  if (path === '/api/account' && method === 'GET') return { user: pub(need()), orders: orders.filter((o) => o.userId === me.id).reverse() };
  if (path === '/api/account' && method === 'PUT') { Object.assign(need(), body); persist(); return { user: pub(me) }; }
  if (path === '/api/account/addresses' && method === 'POST') { need().addresses.push({ id: 'a_' + Date.now().toString(36), ...body }); persist(); return { user: pub(me) }; }
  if (path.startsWith('/api/account/addresses/')) { need().addresses = me.addresses.filter((a) => a.id !== path.split('/').pop()); persist(); return { user: pub(me) }; }
  if (path.startsWith('/api/account/wishlist/')) {
    const pid = decodeURIComponent(path.split('/').pop()); const w = need().wishlist; const i = w.indexOf(pid);
    i >= 0 ? w.splice(i, 1) : w.push(pid); persist(); return { user: pub(me) };
  }
  if (path === '/api/checkout') {
    if (!body.items?.length) throw new Error('Cart is empty');
    const id = `CSM-${Math.floor(100000 + Math.random() * 900000)}`;
    const order = { id, userId: me?.id || null, date: new Date().toISOString(), status: 'Confirmed', paymentMethod: body.paymentMethod, total: body.total, customer: body.customer, address: body.address, items: body.items };
    orders.push(order); lsSet('cosmora_orders', orders);
    return { success: true, orderId: id, order, message: `Your COSMORA demo order ${id} is confirmed (offline demo mode).` };
  }
  if (path === '/api/corporate-enquiry') return { success: true, message: `Thanks ${body.name}! Our corporate gifting team will reach out soon (offline demo mode).` };
  if (path === '/api/newsletter') return { success: true };
  throw new Error('Offline');
}

export async function api(method, path, body) { if (!API_URL) return local(method, path, body); /* no backend */
  try {
    const res = await fetch(API_URL + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(getToken() && !getToken().startsWith('local:') ? { Authorization: `Bearer ${getToken()}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(data.error || 'Request failed'), { http: true });
    return data;
  } catch (e) {
    if (e.http) throw e;              // real server error -> surface it
    return local(method, path, body); // network error -> offline demo mode
  }
}
export const get = (p) => api('GET', p);
export { API_URL };


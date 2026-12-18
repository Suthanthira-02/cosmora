const crypto = require('crypto');
const { db } = require('./store');
const SECRET = process.env.JWT_SECRET || 'cosmora-dev-secret-change-me';
const b64 = (o) => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');

const hash = (pw, salt) => crypto.scryptSync(pw, salt, 32).toString('hex');
function makeUser({ name, email, phone, password }) {
  const salt = crypto.randomBytes(8).toString('hex');
  return { id: 'u_' + crypto.randomBytes(5).toString('hex'), name, email: email.toLowerCase(), phone: phone || '', gender: '', dob: '',
    salt, passwordHash: hash(password, salt), addresses: [], wishlist: [], createdAt: new Date().toISOString() };
}
const checkPassword = (u, pw) => crypto.timingSafeEqual(Buffer.from(hash(pw, u.salt)), Buffer.from(u.passwordHash));

function sign(user) {
  const body = b64({ sub: user.id, exp: Date.now() + 7 * 864e5 });
  const sig = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}
function verify(token) {
  const [body, sig] = String(token || '').split('.');
  if (!body || !sig) return null;
  const good = crypto.createHmac('sha256', SECRET).update(body).digest('base64url');
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return null;
  const p = JSON.parse(Buffer.from(body, 'base64url').toString());
  return p.exp > Date.now() ? p : null;
}
const publicUser = ({ salt, passwordHash, ...u }) => u;

function optionalAuth(req, _res, next) {
  const t = (req.headers.authorization || '').replace('Bearer ', '');
  const p = verify(t);
  req.user = p ? db.users.find((u) => u.id === p.sub) : null;
  next();
}
function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in' });
  next();
}
module.exports = { makeUser, checkPassword, sign, publicUser, optionalAuth, requireAuth };

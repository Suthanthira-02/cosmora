// Tiny JSON-file store for users / orders / enquiries (no DB needed for the demo).
const fs = require('fs');
const path = require('path');
const FILE = path.join(__dirname, '..', 'data', 'store.json');
let db = { users: [], orders: [], enquiries: [], subscribers: [] };
try { db = { ...db, ...JSON.parse(fs.readFileSync(FILE, 'utf8')) }; } catch (_) { /* first run */ }
const save = () => { try { fs.mkdirSync(path.dirname(FILE), { recursive: true }); fs.writeFileSync(FILE, JSON.stringify(db, null, 1)); } catch (_) {} };
module.exports = { db, save };

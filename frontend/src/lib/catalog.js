// Client-side mirror of backend/lib/filter.js — used when the API is offline.
import catalog from '../data/catalog.json';
import site from '../data/site.json';

export { catalog, site };
const norm = (s) => String(s || '').toLowerCase().trim();
export const catKey = (s) => norm(s).replace(/&/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
export const discountOf = (p) => (p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0);
export const inr = (n) => '₹' + Number(n).toLocaleString('en-IN');

export function filterProducts(all, q = {}) {
  let r = [...all];
  if (q.category && q.category !== 'All') r = r.filter((p) => catKey(p.category) === catKey(q.category));
  if (q.sub) r = r.filter((p) => norm(p.subCategory) === norm(q.sub));
  if (q.collection) r = r.filter((p) => catKey(p.collection) === catKey(q.collection));
  if (q.tag) r = r.filter((p) => (p.tags || []).includes(norm(q.tag)));
  if (q.tags) r = r.filter((p) => String(q.tags).split(',').every((t) => (p.tags || []).includes(norm(t))));
  if (q.color) r = r.filter((p) => norm(p.color) === norm(q.color));
  if (q.minPrice) r = r.filter((p) => p.price >= Number(q.minPrice));
  if (q.maxPrice) r = r.filter((p) => p.price <= Number(q.maxPrice));
  if (q.search) {
    const t = norm(q.search);
    r = r.filter((p) => [p.name, p.description, p.subCategory, p.category, p.collection, p.color].some((f) => norm(f).includes(t)));
  }
  switch (q.sort) {
    case 'price-asc': r.sort((a, b) => a.price - b.price); break;
    case 'price-desc': r.sort((a, b) => b.price - a.price); break;
    case 'rating': r.sort((a, b) => b.rating - a.rating); break;
    case 'discount': r.sort((a, b) => discountOf(b) - discountOf(a)); break;
    case 'newest': r.sort((a, b) => Number((b.tags || []).includes('new')) - Number((a.tags || []).includes('new'))); break;
    default: break;
  }
  if (q.limit) r = r.slice(0, Number(q.limit));
  return r;
}

export const PRICE_BUCKETS = [
  { key: 'u1000', label: 'Under ₹1,000', max: 1000 },
  { key: '1000-2500', label: '₹1,000 – ₹2,500', min: 1000, max: 2500 },
  { key: '2500-5000', label: '₹2,500 – ₹5,000', min: 2500, max: 5000 },
  { key: '5000+', label: '₹5,000 & above', min: 5000 },
];

// Catalog filtering shared by the REST API (mirrors frontend/src/lib/catalog.js)
const norm = (s) => String(s || '').toLowerCase().trim();
const catKey = (s) => norm(s).replace(/&/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
const discountOf = (p) => (p.originalPrice ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0);

function filterProducts(all, q = {}) {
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
module.exports = { filterProducts, catKey, discountOf };

import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { Wrap } from '../components/Section';
import { useStore } from '../context/Store';
import { get } from '../lib/api';
import { filterProducts, PRICE_BUCKETS, site } from '../lib/catalog';

const SORTS = [['featured', 'Featured'], ['newest', 'Newest'], ['price-asc', 'Price: Low to High'], ['price-desc', 'Price: High to Low'], ['discount', 'Best Discount'], ['rating', 'Top Rated']];

// `base` = fixed filters for the page, e.g. {tag:'bestseller'} or {category:'Tech'}
export default function Listing({ title, subtitle, base = {}, crumbs = [], banner }) {
  const { all } = useStore();
  const [sp, setSp] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [remote, setRemote] = useState(null);

  const q = Object.fromEntries(sp.entries());
  const bucket = PRICE_BUCKETS.find((b) => b.key === q.price);
  const params = useMemo(() => {
    const p = { ...base };
    if (q.sub) p.sub = q.sub;
    if (q.color) p.color = q.color;
    if (q.collection) p.collection = q.collection;
    if (q.sort) p.sort = q.sort;
    if (q.q) p.search = q.q;
    if (bucket?.min) p.minPrice = bucket.min;
    if (bucket?.max) p.maxPrice = bucket.max;
    if (q.maxPrice) p.maxPrice = q.maxPrice;
    return p;
  }, [sp, JSON.stringify(base)]);

  // Ask the API; fall back to filtering the bundled catalog when the backend is offline
  useEffect(() => {
    let live = true;
    setRemote(null);
    get('/api/products?' + new URLSearchParams(params).toString())
      .then((d) => live && Array.isArray(d) && setRemote(d))
      .catch(() => live && setRemote(filterProducts(all, params)));
    return () => { live = false; };
  }, [params, all]);
  const products = remote ?? filterProducts(all, params);

  const pool = useMemo(() => filterProducts(all, base), [all, JSON.stringify(base)]);
  const facet = (key) => [...new Set(pool.map((p) => p[key]).filter(Boolean))].sort();
  const subs = facet('subCategory'), colors = facet('color'), cols = facet('collection');
  const setQ = (k, v) => { const n = new URLSearchParams(sp); v ? n.set(k, v) : n.delete(k); setSp(n, { replace: true }); };
  const activeCount = ['sub', 'color', 'collection', 'price', 'maxPrice'].filter((k) => q[k]).length;

  const Filters = (
    <div className="space-y-7 text-sm">
      {subs.length > 1 && <FilterGroup title="Category">{subs.map((s) => <Opt key={s} on={q.sub === s} label={s} count={pool.filter((p) => p.subCategory === s).length} click={() => setQ('sub', q.sub === s ? '' : s)} />)}</FilterGroup>}
      <FilterGroup title="Price">{PRICE_BUCKETS.map((b) => <Opt key={b.key} on={q.price === b.key} label={b.label} click={() => setQ('price', q.price === b.key ? '' : b.key)} />)}</FilterGroup>
      {cols.length > 1 && <FilterGroup title="Collection">{cols.map((c) => <Opt key={c} on={q.collection === c} label={c} click={() => setQ('collection', q.collection === c ? '' : c)} />)}</FilterGroup>}
      {colors.length > 1 && <FilterGroup title="Colour">{colors.map((c) => <Opt key={c} on={q.color === c} label={c} click={() => setQ('color', q.color === c ? '' : c)} />)}</FilterGroup>}
      {activeCount > 0 && <button className="text-xs font-bold underline" onClick={() => setSp({}, { replace: true })}>Clear all filters</button>}
    </div>
  );

  return (
    <Wrap className="py-6">
      <nav className="text-xs text-neutral-500 mb-4 flex gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-ink">Home</Link>
        {crumbs.map(([l, to]) => <React.Fragment key={l}>/ {to ? <Link to={to} className="hover:text-ink">{l}</Link> : <span className="text-ink">{l}</span>}</React.Fragment>)}
        {q.sub && <>/ <span className="text-ink">{q.sub}</span></>}
      </nav>

      {banner}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="h-display text-3xl sm:text-4xl">{q.sub || title}</h1>
          {subtitle && <p className="text-sm text-neutral-500 mt-1 max-w-xl">{subtitle}</p>}
          <p className="text-xs text-neutral-400 mt-2">{products.length} {products.length === 1 ? 'product' : 'products'}</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="lg:hidden btn-line !py-2.5" onClick={() => setShowFilters(true)}><SlidersHorizontal className="w-4 h-4" /> Filters{activeCount ? ` (${activeCount})` : ''}</button>
          <select value={q.sort || 'featured'} onChange={(e) => setQ('sort', e.target.value === 'featured' ? '' : e.target.value)} className="border border-neutral-300 px-3 py-2.5 text-xs font-semibold bg-white">
            {SORTS.map(([v, l]) => <option key={v} value={v}>Sort: {l}</option>)}
          </select>
        </div>
      </div>

      {subs.length > 1 && (
        <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6">
          <button onClick={() => setQ('sub', '')} className={`whitespace-nowrap px-4 py-2 text-xs font-semibold border ${!q.sub ? 'bg-ink text-white border-ink' : 'border-neutral-300'}`}>All</button>
          {subs.map((s) => <button key={s} onClick={() => setQ('sub', s)} className={`whitespace-nowrap px-4 py-2 text-xs font-semibold border ${q.sub === s ? 'bg-ink text-white border-ink' : 'border-neutral-300'}`}>{s}</button>)}
        </div>
      )}

      <div className="flex gap-10">
        <aside className="hidden lg:block w-56 shrink-0">{Filters}</aside>
        <div className="flex-1">
          {products.length === 0 ? (
            <div className="bg-mist p-14 text-center"><p className="font-bold text-lg">No products match</p><p className="text-sm text-neutral-500 mt-1">Try clearing a filter.</p></div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">{products.map((p) => <ProductCard key={p._id} product={p} />)}</div>
          )}
        </div>
      </div>

      {showFilters && (
        <div className="fixed inset-0 z-50 bg-black/40 flex" onClick={() => setShowFilters(false)}>
          <div className="bg-white w-80 max-w-[85%] h-full overflow-y-auto p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between mb-6"><h3 className="h-display text-lg">Filters</h3><button onClick={() => setShowFilters(false)}><X className="w-5 h-5" /></button></div>
            {Filters}
            <button className="btn-dark w-full mt-8" onClick={() => setShowFilters(false)}>Show {products.length} results</button>
          </div>
        </div>
      )}
    </Wrap>
  );
}

const FilterGroup = ({ title, children }) => (<div><p className="text-[11px] font-bold uppercase tracking-[0.15em] mb-3">{title}</p><div className="space-y-2">{children}</div></div>);
const Opt = ({ on, label, count, click }) => (
  <button onClick={click} className="flex items-center gap-2.5 w-full text-left group">
    <span className={`w-4 h-4 border flex items-center justify-center ${on ? 'bg-ink border-ink' : 'border-neutral-400 group-hover:border-ink'}`}>{on && <span className="w-1.5 h-1.5 bg-white" />}</span>
    <span className={on ? 'font-semibold' : ''}>{label}</span>{count != null && <span className="text-neutral-400 text-xs ml-auto">{count}</span>}
  </button>
);

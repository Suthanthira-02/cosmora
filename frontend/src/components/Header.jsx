import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X, ChevronDown } from 'lucide-react';
import { useStore } from '../context/Store';
import { site } from '../lib/catalog';
import Img from './Img';

const ANNOUNCE = [
  'Christmas Sale is live — up to 50% off',
  'Free shipping on orders above ₹999',
  'Easy 30-day returns • 6-month warranty',
];

function Mega({ item, all, close }) {
  const cat = site.categories.find((c) => c.to === item.to);
  if (cat) {
    const feat = all.filter((p) => p.category === cat.label && p.source === 'dailyobjects').slice(0, 2);
    const subs = cat.subs.filter((s) => all.some((p) => p.subCategory === s));
    return (
      <div className="grid grid-cols-[1fr_1fr_1fr_1.4fr] gap-8 p-8">
        <div>
          <p className="label !text-ink">{cat.label}</p>
          <ul className="space-y-2 text-sm">
            {subs.map((s) => <li key={s}><Link onClick={close} className="hover:underline" to={`${cat.to}?sub=${encodeURIComponent(s)}`}>{s}</Link></li>)}
            <li><Link onClick={close} className="font-bold underline" to={cat.to}>View all</Link></li>
          </ul>
        </div>
        <div>
          <p className="label !text-ink">Quick Links</p>
          <ul className="space-y-2 text-sm">
            <li><Link onClick={close} to="/bestsellers" className="hover:underline">Bestsellers</Link></li>
            <li><Link onClick={close} to="/new-arrivals" className="hover:underline">New Arrivals</Link></li>
            <li><Link onClick={close} to={`${cat.to}?sort=price-asc`} className="hover:underline">Price: Low to High</Link></li>
            <li><Link onClick={close} to={`${cat.to}?sort=discount`} className="hover:underline">Best Discounts</Link></li>
          </ul>
        </div>
        <div>
          <p className="label !text-ink">Shop By Price</p>
          <ul className="space-y-2 text-sm">
            {[['Under ₹1,000', 'u1000'], ['₹1,000 – ₹2,500', '1000-2500'], ['₹2,500 – ₹5,000', '2500-5000'], ['₹5,000 & above', '5000+']].map(([l, k]) => (
              <li key={k}><Link onClick={close} to={`${cat.to}?price=${k}`} className="hover:underline">{l}</Link></li>
            ))}
          </ul>
        </div>
        <div className="grid grid-cols-2 gap-4">
          {feat.map((p) => (
            <Link key={p._id} to={`/${p.slug}/dp`} onClick={close} className="block">
              <div className="bg-mist aspect-square"><Img src={p.image} alt={p.name} className="w-full h-full object-contain p-2 mix-blend-multiply" /></div>
              <p className="text-[11px] mt-1 line-clamp-2">{p.name}</p>
            </Link>
          ))}
        </div>
      </div>
    );
  }
  if (item.to === '/gifting') {
    const g = site.nav.gifts;
    return (
      <div className="grid grid-cols-4 gap-8 p-8">
        {Object.entries(g).map(([title, links]) => (
          <div key={title}>
            <p className="label !text-ink">{title}</p>
            <ul className="space-y-2 text-sm">
              {links.map((l) => {
                const under = l.match(/under (\d+)/i);
                return <li key={l}><Link onClick={close} className="hover:underline" to={under ? `/gifting?maxPrice=${under[1]}` : `/gifting?for=${encodeURIComponent(l)}`}>{l}</Link></li>;
              })}
            </ul>
          </div>
        ))}
      </div>
    );
  }
  if (item.to === '/collections') {
    return (
      <div className="p-8">
        <p className="label !text-ink">Trending collections</p>
        <div className="grid grid-cols-4 gap-x-8 gap-y-2 text-sm">
          {site.collections.slice(0, 12).map((c) => <Link key={c.slug} onClick={close} to={`/collections/${c.slug}`} className="hover:underline">{c.name} <span className="text-neutral-400">({c.count})</span></Link>)}
        </div>
        <div className="mt-4 flex gap-6 text-sm font-bold underline">
          <Link onClick={close} to="/collections">All Collections</Link><Link onClick={close} to="/artists">Artists of COSMORA</Link><Link onClick={close} to="/corporate-gifting">Corporate Gifting</Link>
        </div>
      </div>
    );
  }
  return null;
}

export default function Header() {
  const { all, cartCount, setCartOpen, user, setAuthOpen } = useStore();
  const nav = useNavigate();
  const [open, setOpen] = useState(null);
  const [mobile, setMobile] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [q, setQ] = useState('');
  const [ann, setAnn] = useState(0);
  useEffect(() => { const t = setInterval(() => setAnn((a) => (a + 1) % ANNOUNCE.length), 3500); return () => clearInterval(t); }, []);
  const submit = (e) => { e.preventDefault(); if (q.trim()) { nav(`/search?q=${encodeURIComponent(q.trim())}`); setSearchOpen(false); setMobile(false); } };
  const close = () => setOpen(null);
  const profile = () => (user ? nav('/account') : setAuthOpen(true));

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-neutral-200" onMouseLeave={close}>
      <div className="bg-ink text-white text-[11px] text-center py-2 tracking-[0.2em] uppercase font-medium">{ANNOUNCE[ann]}</div>
      <div className="max-w-page mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <button className="lg:hidden" onClick={() => setMobile(true)} aria-label="Menu"><Menu className="w-6 h-6" /></button>
        <Link to="/" className="h-display text-2xl tracking-tighter" onClick={close}>COSMORA</Link>
        <nav className="hidden lg:flex items-center gap-7 h-full">
          {site.nav.top.map((it) => (
            <NavLink key={it.to} to={it.to} onMouseEnter={() => setOpen(it.to)} onClick={close}
              className={({ isActive }) => `h-full flex items-center text-[12px] font-bold tracking-[0.12em] border-b-2 ${isActive ? 'border-ink' : 'border-transparent hover:border-ink'}`}>
              {it.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex items-center gap-1 sm:gap-3">
          <button onClick={() => setSearchOpen((s) => !s)} className="p-2" aria-label="Search"><Search className="w-5 h-5" /></button>
          <button onClick={profile} className="p-2 flex items-center gap-1.5" aria-label="Account">
            <User className="w-5 h-5" />{user && <span className="hidden xl:inline text-xs font-semibold">{user.name.split(' ')[0]}</span>}
          </button>
          <Link to="/account/wishlist" className="p-2 hidden sm:block" aria-label="Wishlist"><Heart className="w-5 h-5" /></Link>
          <button onClick={() => setCartOpen(true)} className="p-2 relative" aria-label="Bag">
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && <span className="absolute -top-0.5 -right-0.5 bg-ink text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">{cartCount}</span>}
          </button>
        </div>
      </div>

      {searchOpen && (
        <form onSubmit={submit} className="border-t border-neutral-200 bg-white fade-in">
          <div className="max-w-page mx-auto px-4 sm:px-6 py-3 flex items-center gap-3">
            <Search className="w-4 h-4 text-neutral-400" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search for power banks, backpacks, desk mats…" className="flex-1 outline-none text-sm py-1" />
            <button type="button" onClick={() => setSearchOpen(false)}><X className="w-4 h-4" /></button>
          </div>
        </form>
      )}

      {open && (
        <div className="hidden lg:block absolute inset-x-0 top-full bg-white border-t border-neutral-200 shadow-xl fade-in" onMouseEnter={() => setOpen(open)}>
          <div className="max-w-page mx-auto">
            <Mega item={site.nav.top.find((i) => i.to === open)} all={all} close={close} />
          </div>
        </div>
      )}

      {mobile && (
        <div className="fixed inset-0 z-50 bg-white overflow-y-auto lg:hidden">
          <div className="flex items-center justify-between px-4 h-16 border-b">
            <span className="h-display text-2xl">COSMORA</span>
            <button onClick={() => setMobile(false)}><X className="w-6 h-6" /></button>
          </div>
          <form onSubmit={submit} className="p-4"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="field" /></form>
          <ul className="px-4 divide-y">
            {site.nav.top.map((it) => {
              const cat = site.categories.find((c) => c.to === it.to);
              return (
                <li key={it.to} className="py-3">
                  <div className="flex items-center justify-between">
                    <Link to={it.to} onClick={() => setMobile(false)} className="text-sm font-bold tracking-[0.1em]">{it.label}</Link>
                    {cat && <ChevronDown className="w-4 h-4 text-neutral-400" />}
                  </div>
                  {cat && <div className="flex flex-wrap gap-2 mt-2">{cat.subs.filter((s) => all.some((p) => p.subCategory === s)).map((s) => <Link key={s} onClick={() => setMobile(false)} to={`${cat.to}?sub=${encodeURIComponent(s)}`} className="text-xs bg-mist px-2.5 py-1">{s}</Link>)}</div>}
                </li>
              );
            })}
            {[['BESTSELLERS', '/bestsellers'], ['ARTISTS', '/artists'], ['CORPORATE GIFTING', '/corporate-gifting'], ['MY ACCOUNT', '/account']].map(([l, t]) => (
              <li key={t} className="py-3"><Link to={t} onClick={() => setMobile(false)} className="text-sm font-bold tracking-[0.1em]">{l}</Link></li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, Minus, Plus, RotateCcw, ShieldCheck, Truck, ChevronDown, Star } from 'lucide-react';
import Img from '../components/Img';
import { ProductRow, SectionHead, Wrap } from '../components/Section';
import { useStore } from '../context/Store';
import { discountOf, inr } from '../lib/catalog';

export default function Product() {
  const { slug } = useParams();
  const { all, addToCart, setCheckoutTotal, toggleWishlist, user } = useStore();
  const p = all.find((x) => x.slug === slug);
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [open, setOpen] = useState('desc');
  if (!p) return <Wrap className="py-24 text-center"><h1 className="h-display text-3xl">Product not found</h1><Link to="/" className="btn-dark mt-6">Back to home</Link></Wrap>;

  const d = discountOf(p);
  const related = all.filter((x) => x._id !== p._id && x.subCategory === p.subCategory).concat(all.filter((x) => x._id !== p._id && x.collection === p.collection)).filter((x, i, a) => a.findIndex((y) => y._id === x._id) === i).slice(0, 10);
  const liked = user?.wishlist?.includes(p._id);
  const catTo = { Tech: '/tech', 'Bags & Wallets': '/bags-wallets', 'Work Essentials': '/work-essentials' }[p.category];
  const specs = [['Category', p.category], ['Type', p.subCategory], ['Collection', p.collection], ['Colour', p.color], ['SKU', p.pid]];
  const acc = [
    ['desc', 'Description', <p key="d">{p.description}</p>],
    ['spec', 'Specifications', <dl key="s" className="grid grid-cols-[110px_1fr] gap-y-2">{specs.map(([k, v]) => <React.Fragment key={k}><dt className="text-neutral-500">{k}</dt><dd>{v}</dd></React.Fragment>)}</dl>],
    ['ret', 'Returns & warranty', <p key="r">30-day easy returns. 6-month warranty against manufacturing defects. Free shipping on orders above ₹999.</p>],
  ];
  return (
    <Wrap className="py-6">
      <nav className="text-xs text-neutral-500 mb-5 flex gap-1.5 flex-wrap">
        <Link to="/" className="hover:text-ink">Home</Link>/ <Link to={catTo} className="hover:text-ink">{p.category}</Link>/ <Link to={`${catTo}?sub=${encodeURIComponent(p.subCategory)}`} className="hover:text-ink">{p.subCategory}</Link>/ <span className="text-ink line-clamp-1">{p.name}</span>
      </nav>
      <div className="grid md:grid-cols-2 gap-8 lg:gap-14">
        <div className="bg-mist aspect-square md:sticky md:top-32 self-start">
          <Img src={p.imageLarge || p.image} alt={p.name} className="w-full h-full object-contain p-8 mix-blend-multiply" />
        </div>
        <div className="space-y-5">
          {p.badge && <span className="inline-block bg-ink text-white text-[10px] font-bold tracking-[0.15em] px-2.5 py-1 uppercase">{p.badge}</span>}
          <h1 className="h-display text-2xl sm:text-3xl leading-tight !normal-case">{p.name}</h1>
          <div className="flex items-center gap-3 text-sm"><span className="flex items-center gap-1 font-semibold">{p.rating}<Star className="w-4 h-4 fill-amber-400 text-amber-400" /></span><span className="text-neutral-400">{p.reviews} ratings</span></div>
          <div>
            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-3xl font-extrabold">{inr(p.price)}</span>
              {d > 0 && <><span className="text-neutral-400 line-through">{inr(p.originalPrice)}</span><span className="text-sm font-bold text-accent">{d}% OFF</span></>}
            </div>
            <p className="text-xs text-neutral-500 mt-1">Inclusive of all taxes</p>
          </div>
          <p className="text-sm"><span className="text-neutral-500">Colour:</span> <strong>{p.color}</strong></p>
          <div className="flex items-center gap-3">
            <div className="flex items-center border">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3"><Minus className="w-4 h-4" /></button><span className="w-8 text-center font-semibold">{qty}</span><button onClick={() => setQty(qty + 1)} className="p-3"><Plus className="w-4 h-4" /></button>
            </div>
            <button onClick={() => addToCart(p, qty)} className="btn-dark flex-1 !py-4">Add to Bag</button>
            <button onClick={() => toggleWishlist(p._id)} className="border p-4" aria-label="Wishlist"><Heart className={`w-5 h-5 ${liked ? 'fill-red-500 text-red-500' : ''}`} /></button>
          </div>
          <button onClick={() => { addToCart(p, qty, false); setCheckoutTotal(p.price * qty + (p.price * qty > 999 ? 0 : 99)); }} className="btn-line w-full !py-4">Buy it now</button>

          <div className="border p-4">
            <p className="label">Check delivery</p>
            <div className="flex gap-2"><input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 6))} placeholder="Enter pincode" className="field" />
              <button onClick={() => setPinMsg(pin.length === 6 ? 'Delivery in 3–5 business days. Free shipping eligible.' : 'Enter a valid 6-digit pincode')} className="btn-line !px-5">Check</button></div>
            {pinMsg && <p className="text-xs mt-2 text-accent font-semibold">{pinMsg}</p>}
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold">
            {[[Truck, 'Free delivery above ₹999'], [RotateCcw, '30-day returns'], [ShieldCheck, '6-month warranty']].map(([I, t]) => <div key={t} className="bg-mist py-3 px-1"><I className="w-5 h-5 mx-auto mb-1" strokeWidth={1.5} />{t}</div>)}
          </div>
          <div className="divide-y border-y text-sm">
            {acc.map(([k, t, body]) => (
              <div key={k}><button onClick={() => setOpen(open === k ? '' : k)} className="w-full flex justify-between items-center py-4 font-bold text-xs uppercase tracking-[0.15em]">{t}<ChevronDown className={`w-4 h-4 transition ${open === k ? 'rotate-180' : ''}`} /></button>{open === k && <div className="pb-4 text-neutral-600 fade-in">{body}</div>}</div>
            ))}
          </div>
          {p.sourceUrl && <a href={p.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-neutral-400 underline">Original listing on DailyObjects</a>}
        </div>
      </div>
      {related.length > 0 && <div className="pt-16"><SectionHead title="You may also like" /><ProductRow products={related} /></div>}
    </Wrap>
  );
}

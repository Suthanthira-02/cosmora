import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import Img from './Img';
import { useStore } from '../context/Store';
import { discountOf, inr } from '../lib/catalog';

export default function ProductCard({ product: p }) {
  const { addToCart, toggleWishlist, user } = useStore();
  const d = discountOf(p);
  const liked = user?.wishlist?.includes(p._id);
  return (
    <div className="group flex flex-col">
      <div className="relative bg-mist aspect-[4/5] overflow-hidden">
        <Link to={`/${p.slug}/dp`} className="block w-full h-full">
          <Img src={p.image} alt={p.name} className="w-full h-full object-contain p-4 mix-blend-multiply group-hover:scale-105 transition duration-500" />
        </Link>
        {p.badge && (
          <span className="absolute top-2.5 left-2.5 bg-white text-[10px] font-bold tracking-[0.12em] px-2 py-1 uppercase">{p.badge}</span>
        )}
        <button onClick={() => toggleWishlist(p._id)} aria-label="Wishlist"
          className="absolute top-2 right-2 p-1.5 bg-white/80 hover:bg-white rounded-full">
          <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : 'text-neutral-700'}`} />
        </button>
        <div className="absolute left-2.5 bottom-2.5 bg-white/90 text-[11px] font-semibold px-1.5 py-0.5 flex items-center gap-1">
          {p.rating} <Star className="w-3 h-3 fill-amber-400 text-amber-400" /> <span className="text-neutral-400">| {p.reviews}</span>
        </div>
        <button onClick={() => addToCart(p)}
          className="absolute inset-x-0 bottom-0 bg-ink text-white text-[11px] font-bold tracking-[0.15em] uppercase py-3 translate-y-full group-hover:translate-y-0 transition hidden md:block">
          Add to Bag
        </button>
      </div>
      <Link to={`/${p.slug}/dp`} className="pt-3 space-y-1">
        <p className="text-[11px] uppercase tracking-wider text-neutral-400">{p.subCategory}</p>
        <h3 className="text-[13px] font-medium leading-snug line-clamp-2 min-h-[2.5em]">{p.name}</h3>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="font-bold text-sm">{inr(p.price)}</span>
          {d > 0 && <><span className="text-xs text-neutral-400 line-through">{inr(p.originalPrice)}</span><span className="text-[11px] font-bold text-accent">{d}% OFF</span></>}
        </div>
      </Link>
      <button onClick={() => addToCart(p)} className="md:hidden mt-2 border border-ink text-[11px] font-bold tracking-[0.12em] uppercase py-2">Add to Bag</button>
    </div>
  );
}

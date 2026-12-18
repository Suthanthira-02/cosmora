import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';

export function SectionHead({ title, sub, to, cta = 'View All' }) {
  return (
    <div className="flex items-end justify-between mb-6 gap-4">
      <div>
        <h2 className="h-display text-2xl sm:text-3xl">{title}</h2>
        {sub && <p className="text-sm text-neutral-500 mt-1">{sub}</p>}
      </div>
      {to && <Link to={to} className="text-xs font-bold uppercase tracking-[0.15em] border-b border-ink pb-0.5 whitespace-nowrap">{cta}</Link>}
    </div>
  );
}

export function Row({ children, itemClass = 'w-[44%] sm:w-[30%] lg:w-[22.5%]' }) {
  const ref = useRef(null);
  const go = (d) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="relative group/row">
      <div ref={ref} className="flex gap-4 overflow-x-auto no-scrollbar snap-x scroll-smooth">
        {React.Children.map(children, (c) => <div className={`shrink-0 snap-start ${itemClass}`}>{c}</div>)}
      </div>
      <button onClick={() => go(-1)} className="hidden md:flex absolute -left-4 top-1/3 w-9 h-9 bg-white shadow items-center justify-center opacity-0 group-hover/row:opacity-100 transition"><ChevronLeft className="w-5 h-5" /></button>
      <button onClick={() => go(1)} className="hidden md:flex absolute -right-4 top-1/3 w-9 h-9 bg-white shadow items-center justify-center opacity-0 group-hover/row:opacity-100 transition"><ChevronRight className="w-5 h-5" /></button>
    </div>
  );
}

export const ProductRow = ({ products }) => <Row>{products.map((p) => <ProductCard key={p._id} product={p} />)}</Row>;
export const Wrap = ({ children, className = '' }) => <div className={`max-w-page mx-auto px-4 sm:px-6 ${className}`}>{children}</div>;

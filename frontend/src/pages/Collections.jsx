import React from 'react';
import { Link } from 'react-router-dom';
import Img from '../components/Img';
import { Wrap } from '../components/Section';
import { inr, site } from '../lib/catalog';

export function Collections() {
  return (
    <Wrap className="py-8">
      <h1 className="h-display text-3xl sm:text-4xl">Collections</h1>
      <p className="text-sm text-neutral-500 mt-1 mb-8">Shop by product range — each one designed as a family.</p>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {site.collections.map((c) => (
          <Link key={c.slug} to={`/collections/${c.slug}`} className="group bg-mist block">
            <div className="aspect-square overflow-hidden relative">
              <Img src={c.image} alt={c.name} className="w-full h-full object-contain p-6 mix-blend-multiply group-hover:scale-105 transition duration-500" />
              {c.trending && <span className="absolute top-3 left-3 bg-white text-[10px] font-bold tracking-[0.12em] px-2 py-1">TRENDING</span>}
            </div>
            <div className="p-4 bg-white border-t"><p className="h-display text-lg">{c.name}</p><p className="text-xs text-neutral-500">{c.count} products • from {inr(c.from)}</p></div>
          </Link>
        ))}
      </div>
    </Wrap>
  );
}

export function ShopByCategory() {
  return (
    <Wrap className="py-8">
      <h1 className="h-display text-3xl sm:text-4xl">Shop by Category</h1>
      {site.categories.map((c) => (
        <section key={c.key} className="mt-10">
          <div className="flex items-end justify-between mb-4"><h2 className="h-display text-xl">{c.label}</h2><Link to={c.to} className="text-xs font-bold uppercase tracking-[0.15em] border-b border-ink">View all</Link></div>
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {site.categoryTiles.filter((t) => t.category === c.label).map((t) => (
              <Link key={t.label} to={t.to} className="group text-center">
                <div className="bg-mist aspect-square overflow-hidden"><Img src={t.image} alt={t.label} className="w-full h-full object-contain p-4 mix-blend-multiply group-hover:scale-105 transition duration-500" /></div>
                <p className="text-sm font-semibold mt-2">{t.label}</p><p className="text-xs text-neutral-400">{t.count} products</p>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </Wrap>
  );
}

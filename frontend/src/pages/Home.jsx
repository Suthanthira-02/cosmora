import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { ProductRow, Row, SectionHead, Wrap } from '../components/Section';
import Img from '../components/Img';
import { useStore } from '../context/Store';
import { filterProducts, inr, site } from '../lib/catalog';

const BLOGS = [
  ['The Celebrated Stack Ecosystem Arrives for Samsung', 'Product'],
  ['How to Get the Best Out of Your Loop Powerbank', 'Product'],
  ['Portable, Foldable or Adjustable? Picking the Right Laptop Stand for Bed Use', 'Product'],
  ['Minimal Travel Wallet Ideas for People Who Hate Carrying Too Much', 'Culture'],
];

function Hero({ all }) {
  const by = (slug) => all.find((p) => p.slug === slug)?.imageLarge || all.find((p) => p.slug === slug)?.image;
  const slides = [
    { bg: 'from-[#7a1020] to-[#c8102e]', kicker: 'The Christmas Sale', title: 'Go big on joy', text: 'Up to 50% off on bags, power banks and watch bands. Free gifting charms on select orders.', cta: 'Shop Gifting', to: '/gifting', img: by('scarlet-wing-city-tote') },
    { bg: 'from-[#0b1d3a] to-[#1f4d8f]', kicker: 'New in tech', title: 'Power that looks good', text: 'Qi2 MagSafe-compatible chargers and power banks, fresh off the shelf.', cta: 'Shop New in Tech', to: '/new-in-tech', img: by('node-2-in-1-wireless-charging-ecosystem') },
    { bg: 'from-[#1f2a1c] to-[#4a6b3a]', kicker: 'Bestsellers', title: 'Loved by everyone', text: 'Our most-picked backpacks, sleeves, desk mats and chargers.', cta: 'Shop Bestsellers', to: '/bestsellers', img: by('pivot-taiga-backpack-sand') },
  ];
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6000); return () => clearInterval(t); }, []);
  const s = slides[i];
  return (
    <section className={`relative overflow-hidden bg-gradient-to-br ${s.bg} text-white transition-colors`}>
      <Wrap className="grid md:grid-cols-2 items-center gap-6 py-12 md:py-0 md:h-[460px]" key={i}>
        <div className="fade-in space-y-4 order-2 md:order-1">
          <p className="text-[11px] font-bold uppercase tracking-[0.3em] opacity-80">{s.kicker}</p>
          <h1 className="h-display text-5xl sm:text-7xl leading-[0.95]">{s.title}</h1>
          <p className="max-w-md text-sm sm:text-base opacity-90">{s.text}</p>
          <Link to={s.to} className="inline-flex items-center gap-2 bg-white text-ink px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em] hover:bg-neutral-200 transition">{s.cta} <ArrowRight className="w-4 h-4" /></Link>
        </div>
        <div className="fade-in order-1 md:order-2 relative h-56 md:h-full">
          <Img src={s.img} alt={s.title} className="absolute inset-0 w-full h-full object-contain p-2 md:p-8 drop-shadow-2xl" />
        </div>
      </Wrap>
      <button onClick={() => setI((i + slides.length - 1) % slides.length)} className="hidden md:flex absolute left-3 top-1/2 w-9 h-9 bg-white/20 hover:bg-white/40 items-center justify-center"><ChevronLeft /></button>
      <button onClick={() => setI((i + 1) % slides.length)} className="hidden md:flex absolute right-3 top-1/2 w-9 h-9 bg-white/20 hover:bg-white/40 items-center justify-center"><ChevronRight /></button>
      <div className="absolute bottom-3 inset-x-0 flex justify-center gap-2">{slides.map((_, n) => <button key={n} onClick={() => setI(n)} className={`h-1 transition-all ${n === i ? 'w-8 bg-white' : 'w-4 bg-white/50'}`} />)}</div>
    </section>
  );
}

export default function Home() {
  const { all } = useStore();
  const bestsellers = filterProducts(all, { tag: 'bestseller' }).slice(0, 10);
  const newTech = filterProducts(all, { tags: 'new,tech' }).slice(0, 10);
  const newStyle = filterProducts(all, { tags: 'new,style' }).slice(0, 10);
  const trending = site.collections.filter((c) => c.trending);
  const topCats = site.categories.map((c) => ({ ...c, image: all.find((p) => p.category === c.label && p.source === 'dailyobjects')?.image, n: all.filter((p) => p.category === c.label).length }));

  return (
    <div>
      <Hero all={all} />

      {/* SHOP BY CATEGORY */}
      <Wrap className="pt-14">
        <SectionHead title="Shop by Category" to="/shop-by-category" />
        <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-8">
          {topCats.map((c) => (
            <Link key={c.key} to={c.to} className="group relative bg-mist aspect-[4/3] sm:aspect-[16/10] overflow-hidden flex items-end p-3 sm:p-5">
              <Img src={c.image} alt={c.label} className="absolute inset-0 w-full h-full object-contain p-6 sm:p-10 mix-blend-multiply group-hover:scale-105 transition duration-500" />
              <div className="relative"><p className="h-display text-sm sm:text-2xl">{c.label}</p><p className="text-[11px] text-neutral-500 hidden sm:block">{c.n} products</p></div>
            </Link>
          ))}
        </div>
        <Row itemClass="w-[30%] sm:w-[18%] lg:w-[12.5%]">
          {site.categoryTiles.map((t) => (
            <Link key={t.label} to={t.to} className="block text-center group">
              <div className="bg-mist aspect-square rounded-full overflow-hidden"><Img src={t.image} alt={t.label} className="w-full h-full object-contain p-4 mix-blend-multiply group-hover:scale-110 transition duration-500" /></div>
              <p className="text-xs font-semibold mt-2.5">{t.label}</p>
            </Link>
          ))}
        </Row>
      </Wrap>

      {/* BESTSELLERS */}
      <Wrap className="pt-16">
        <SectionHead title="Bestsellers" sub="Our most-loved picks" to="/bestsellers" />
        <ProductRow products={bestsellers} />
      </Wrap>

      {/* NEW IN TECH */}
      <Wrap className="pt-16">
        <SectionHead title="New in Tech" sub="Chargers, power banks and tech organisers" to="/new-in-tech" />
        <ProductRow products={newTech} />
      </Wrap>

      {/* TRENDING COLLECTION */}
      <section className="bg-mist mt-16 py-14">
        <Wrap>
          <SectionHead title="Trending Collection" sub="Ranges everyone is talking about" to="/collections" />
          <Row itemClass="w-[70%] sm:w-[38%] lg:w-[24%]">
            {trending.map((c) => (
              <Link key={c.slug} to={`/collections/${c.slug}`} className="group block bg-white">
                <div className="aspect-square overflow-hidden"><Img src={c.image} alt={c.name} className="w-full h-full object-contain p-6 mix-blend-multiply group-hover:scale-105 transition duration-500" /></div>
                <div className="p-4 border-t"><p className="h-display text-lg">{c.name}</p><p className="text-xs text-neutral-500">{c.count} products • from {inr(c.from)}</p></div>
              </Link>
            ))}
          </Row>
        </Wrap>
      </section>

      {/* NEW IN STYLE */}
      <Wrap className="pt-16">
        <SectionHead title="New in Style" sub="Bags, watch bands and charms" to="/new-in-style" />
        <ProductRow products={newStyle} />
      </Wrap>

      {/* ARTISTS */}
      <Wrap className="pt-16">
        <SectionHead title="Artists of COSMORA" sub="Limited-run art collaborations" to="/artists" />
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {site.artists.map((a) => (
            <Link key={a.slug} to={`/artists/${a.slug}`} className="group block text-center">
              <div className="aspect-square bg-mist overflow-hidden"><Img src={a.image} alt={a.name} className="w-full h-full object-contain p-4 mix-blend-multiply group-hover:scale-105 transition duration-500" /></div>
              <p className="font-bold text-sm mt-3">{a.name}</p><p className="text-xs text-neutral-500">{a.style}</p>
            </Link>
          ))}
        </div>
      </Wrap>

      {/* CORPORATE GIFTING */}
      <Wrap className="pt-16">
        <div className="grid md:grid-cols-2 bg-ink text-white overflow-hidden">
          <div className="p-8 sm:p-14 flex flex-col justify-center gap-4">
            <p className="text-[11px] uppercase tracking-[0.3em] text-neutral-400">Corporate Gifting</p>
            <h2 className="h-display text-3xl sm:text-5xl leading-none">Welcome with purpose</h2>
            <p className="text-sm text-neutral-300 max-w-md">Design-led employee hampers, bulk orders and personalised gifting for onboarding, festive and co-branded moments.</p>
            <div><Link to="/corporate-gifting" className="inline-flex items-center gap-2 bg-white text-ink px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em]">Explore now <ArrowRight className="w-4 h-4" /></Link></div>
          </div>
          <div className="min-h-[260px] bg-neutral-800"><Img src="https://images.dailyobjects.com/marche/assets/images/other-2/onboarding1.jpg" alt="Corporate gifting" className="w-full h-full object-cover" /></div>
        </div>
      </Wrap>

      {/* BLOG */}
      <Wrap className="pt-16">
        <SectionHead title="Recently Added" sub="From the blog" to="/blog" cta="Read more" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {BLOGS.map(([t, c]) => (
            <Link key={t} to="/blog" className="border p-5 hover:border-ink transition flex flex-col justify-between min-h-[150px]">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">{c}</p>
              <h3 className="font-semibold text-sm mt-3">{t}</h3>
            </Link>
          ))}
        </div>
      </Wrap>
    </div>
  );
}

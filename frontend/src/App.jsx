import React, { useEffect } from 'react';
import { Link, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import CheckoutModal from './components/CheckoutModal';
import AuthModal from './components/AuthModal';
import Home from './pages/Home';
import Listing from './pages/Listing';
import Product from './pages/Product';
import Account from './pages/Account';
import CorporateGifting from './pages/CorporateGifting';
import Static from './pages/Static';
import { Artists, ArtistPage } from './pages/Artists';
import { Collections, ShopByCategory } from './pages/Collections';
import { useStore } from './context/Store';
import { site } from './lib/catalog';
import { Wrap } from './components/Section';

function ScrollTop() { const { pathname } = useLocation(); useEffect(() => { window.scrollTo(0, 0); }, [pathname]); return null; }

const Search = () => { const [sp] = useSearchParams(); const q = sp.get('q') || ''; return <Listing key={q} title={`Results for “${q}”`} base={{ search: q }} crumbs={[['Search']]} />; };
const CollectionPage = () => {
  const { slug } = useParams();
  const c = site.collections.find((x) => x.slug === slug);
  return <Listing key={slug} title={c ? `${c.name} Collection` : 'Collection'} subtitle={c ? `${c.count} products • from ₹${c.from}` : ''} base={{ collection: slug }} crumbs={[['Collections', '/collections'], [c?.name || slug]]} />;
};
const GiftTabs = () => {
  const [sp] = useSearchParams();
  const who = sp.get('for');
  return <Listing key={sp.toString()} title={who ? `Gifts for ${who}` : 'Gifting'} subtitle="Thoughtful gifts for every occasion. Use the price filter or the Gifting menu to narrow down." base={{ sort: 'rating' }} crumbs={[['Gifting']]}
    banner={<div className="bg-gradient-to-r from-[#7a1020] to-[#c8102e] text-white p-6 sm:p-10 mb-8"><p className="text-[11px] uppercase tracking-[0.3em] opacity-80">The Christmas Sale</p><p className="h-display text-3xl sm:text-5xl">Go big on joy</p><div className="flex gap-2 flex-wrap mt-4">{[500, 1000, 1500, 2000, 3000, 5000].map((n) => <Link key={n} to={`/gifting?maxPrice=${n}`} className="bg-white/15 hover:bg-white hover:text-ink px-3 py-1.5 text-xs font-semibold transition">Under ₹{n}</Link>)}</div></div>} />;
};

export default function App() {
  const { toast } = useStore();
  const statics = ['about-us', 'stores', 'blog', 'news', 'contact-us', 'faqs', 'terms-of-use', 'warranty-policy', 'privacy-and-security-policy'];
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollTop />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/tech" element={<Listing title="Tech Accessories" subtitle="Chargers, power banks, cables and watch bands." base={{ category: 'Tech' }} crumbs={[['Tech']]} />} />
          <Route path="/bags-wallets" element={<Listing title="Bags & Wallets" subtitle="Backpacks, crossbodies, messengers, totes and sleeves." base={{ category: 'Bags & Wallets' }} crumbs={[['Bags & Wallets']]} />} />
          <Route path="/work-essentials" element={<Listing title="Work Essentials" subtitle="Organisers, desk mats and stands for a better workday." base={{ category: 'Work Essentials' }} crumbs={[['Work Essentials']]} />} />
          <Route path="/bestsellers" element={<Listing title="Bestsellers" subtitle="Only our bestselling products — the ones everyone keeps coming back for." base={{ tag: 'bestseller' }} crumbs={[['Bestsellers']]} />} />
          <Route path="/new-arrivals" element={<Listing title="New Arrivals" subtitle="Just landed." base={{ tag: 'new', sort: 'newest' }} crumbs={[['New Arrivals']]} />} />
          <Route path="/new-in-tech" element={<Listing title="New in Tech" subtitle="The latest chargers, power banks and tech organisers." base={{ tags: 'new,tech' }} crumbs={[['New in Tech']]} />} />
          <Route path="/new-in-style" element={<Listing title="New in Style" subtitle="Fresh bags, watch bands and charms." base={{ tags: 'new,style' }} crumbs={[['New in Style']]} />} />
          <Route path="/trending" element={<Listing title="Trending Now" base={{ tag: 'trending' }} crumbs={[['Trending']]} />} />
          <Route path="/shop-by-apple" element={<Listing title="Shop by Apple" subtitle="MagSafe, Qi2, Apple Watch and MacBook essentials." base={{ tag: 'apple' }} crumbs={[['Shop by Apple']]} />} />
          <Route path="/shop-by-category" element={<ShopByCategory />} />
          <Route path="/gifting" element={<GiftTabs />} />
          <Route path="/collections" element={<Collections />} />
          <Route path="/collections/:slug" element={<CollectionPage />} />
          <Route path="/artists" element={<Artists />} />
          <Route path="/artists/:slug" element={<ArtistPage />} />
          <Route path="/corporate-gifting" element={<CorporateGifting />} />
          <Route path="/search" element={<Search />} />
          <Route path="/account" element={<Account />} />
          <Route path="/account/:tab" element={<Account />} />
          <Route path="/:slug/dp" element={<Product />} />
          {statics.map((s) => <Route key={s} path={`/${s}`} element={<Static page={s} />} />)}
          <Route path="*" element={<Wrap className="py-24 text-center"><h1 className="h-display text-4xl">404</h1><p className="text-neutral-500 mt-2">We couldn't find that page.</p><Link to="/" className="btn-dark mt-6">Back to home</Link></Wrap>} />
        </Routes>
      </main>
      <Footer />
      <CartDrawer />
      <CheckoutModal />
      <AuthModal />
      {toast && <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[70] bg-ink text-white text-xs font-semibold px-5 py-3 fade-in shadow-lg">{toast}</div>}
    </div>
  );
}

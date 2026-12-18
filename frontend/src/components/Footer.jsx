import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Linkedin, Twitter, Youtube, Truck, RotateCcw, ShieldCheck, Smartphone, Apple } from 'lucide-react';
import { site } from '../lib/catalog';
import { api } from '../lib/api';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const sub = async (e) => { e.preventDefault(); try { await api('POST', '/api/newsletter', { email }); setDone(true); setEmail(''); } catch {} };
  const social = [[Instagram, 'Instagram'], [Facebook, 'Facebook'], [Youtube, 'YouTube'], [Twitter, 'Twitter'], [Linkedin, 'LinkedIn']];
  return (
    <footer className="mt-20">
      <div className="bg-mist">
        <div className="max-w-page mx-auto px-4 sm:px-6 py-8 grid grid-cols-1 sm:grid-cols-3 gap-6 text-center sm:text-left">
          {[[Truck, 'Quick Delivery', 'Free shipping above ₹999'], [RotateCcw, 'Easy Returns', '30-day hassle-free returns'], [ShieldCheck, 'Quality Assured', '6-month warranty on every product']].map(([I, t, s]) => (
            <div key={t} className="flex items-center justify-center sm:justify-start gap-3"><I className="w-7 h-7" strokeWidth={1.4} /><div><p className="text-sm font-bold uppercase tracking-wider">{t}</p><p className="text-xs text-neutral-500">{s}</p></div></div>
          ))}
        </div>
      </div>

      <div className="bg-ink text-neutral-300">
        <div className="max-w-page mx-auto px-4 sm:px-6 pt-12 pb-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-10 border-b border-neutral-800">
            <h3 className="h-display text-white text-xl sm:text-2xl max-w-md leading-tight">Get exclusive access to new products, deals & surprise treats</h3>
            <form onSubmit={sub} className="flex w-full lg:max-w-md">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className="flex-1 bg-transparent border border-neutral-600 px-4 py-3 text-sm text-white placeholder:text-neutral-500 focus:outline-none focus:border-white" />
              <button className="bg-white text-ink px-6 text-xs font-bold uppercase tracking-[0.15em]">{done ? 'Subscribed ✓' : 'Subscribe'}</button>
            </form>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-5 gap-8 py-10 text-sm">
            <div className="col-span-2 lg:col-span-1">
              <p className="h-display text-white text-2xl">COSMORA</p>
              <p className="text-xs text-neutral-500 mt-2 max-w-[220px]">Designed for everyday carry. Tech, bags & work essentials.</p>
            </div>
            {Object.entries(site.nav.footer).map(([title, links]) => (
              <div key={title}>
                <p className="text-white text-[12px] font-bold uppercase tracking-[0.15em] mb-4">{title}</p>
                <ul className="space-y-2.5">{links.map(([l, to]) => <li key={l}><Link to={to} className="hover:text-white">{l}</Link></li>)}</ul>
              </div>
            ))}
            <div>
              <p className="text-white text-[12px] font-bold uppercase tracking-[0.15em] mb-4">Follow Us</p>
              <div className="flex gap-3 flex-wrap">{social.map(([I, n]) => <a key={n} href="#" aria-label={n} className="w-9 h-9 border border-neutral-600 flex items-center justify-center hover:bg-white hover:text-ink transition"><I className="w-4 h-4" /></a>)}</div>
            </div>
            <div>
              <p className="text-white text-[12px] font-bold uppercase tracking-[0.15em] mb-4">Download Our App</p>
              <div className="space-y-2">
                <a href="#" className="flex items-center gap-2 border border-neutral-600 px-3 py-2 text-xs hover:bg-white hover:text-ink transition"><Smartphone className="w-4 h-4" /> Get it on Android</a>
                <a href="#" className="flex items-center gap-2 border border-neutral-600 px-3 py-2 text-xs hover:bg-white hover:text-ink transition"><Apple className="w-4 h-4" /> Download on iOS</a>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-neutral-800 flex flex-col sm:flex-row justify-between gap-2 text-[11px] text-neutral-500">
            <p>© 2026 COSMORA. Demo storefront modelled on DailyObjects — not affiliated with DailyObjects.</p>
            <p className="flex gap-4"><Link to="/terms-of-use" className="hover:text-white">Terms of use</Link><Link to="/privacy-and-security-policy" className="hover:text-white">Privacy policy</Link></p>
          </div>
        </div>
      </div>
    </footer>
  );
}

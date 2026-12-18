import React, { useState } from 'react';
import { Download, Gift, Leaf, PartyPopper, Handshake } from 'lucide-react';
import Img from '../components/Img';
import { ProductRow, SectionHead, Wrap } from '../components/Section';
import { useStore } from '../context/Store';
import { api } from '../lib/api';
import { filterProducts } from '../lib/catalog';

const THEMES = [
  [Gift, 'Onboarding', 'Welcome with purpose — curated kits that reflect your company values.'],
  [PartyPopper, 'Festive', 'Make every festival memorable with design-led hampers for the whole team.'],
  [Handshake, 'Co-Branding', 'Add your logo to bags, organisers and desk essentials.'],
  [Leaf, 'Eco-Friendly', 'Thoughtful materials and packaging for conscious gifting.'],
];

export default function CorporateGifting() {
  const { all } = useStore();
  const [f, setF] = useState({ name: '', email: '', company: '', phone: '', quantity: '50-100', message: '' });
  const [res, setRes] = useState('');
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const picks = ['Tech Organisers', 'Messenger Bags', 'Backpacks', 'Desk Mats'].flatMap((s) => filterProducts(all, { sub: s }).slice(0, 2));

  const submit = async (e) => {
    e.preventDefault(); setErr('');
    try { const d = await api('POST', '/api/corporate-enquiry', f); setRes(d.message); } catch (x) { setErr(x.message); }
  };
  const catalogue = () => {
    const rows = [['Name', 'Category', 'Type', 'Price (INR)', 'MRP (INR)'], ...all.map((p) => [p.name, p.category, p.subCategory, p.price, p.originalPrice || p.price])];
    const csv = rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'cosmora-catalogue.csv'; a.click();
  };

  return (
    <div>
      <section className="bg-ink text-white">
        <Wrap className="grid md:grid-cols-2 gap-0 items-stretch !px-0 sm:!px-6">
          <div className="p-8 sm:p-14 flex flex-col justify-center gap-5">
            <p className="text-[11px] uppercase tracking-[0.3em] text-neutral-400">Corporate Gifting</p>
            <h1 className="h-display text-4xl sm:text-6xl leading-[0.95]">Corporate gift hampers & custom gifting</h1>
            <p className="text-neutral-300 max-w-md text-sm">Design-led employee hampers, bulk orders and personalised gifting. Free delivery, 30-day returns, 6-month warranty.</p>
            <div className="flex gap-3 flex-wrap"><a href="#enquire" className="inline-flex bg-white text-ink px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em]">Get a quote</a>
              <button onClick={catalogue} className="inline-flex items-center gap-2 border border-white px-7 py-3.5 text-xs font-bold uppercase tracking-[0.15em] hover:bg-white hover:text-ink transition"><Download className="w-4 h-4" /> Download catalogue</button></div>
          </div>
          <div className="min-h-[300px] bg-neutral-800"><Img src="https://images.dailyobjects.com/marche/assets/images/other-2/onboarding1.jpg" alt="Corporate gifting" className="w-full h-full object-cover" /></div>
        </Wrap>
      </section>

      <Wrap className="py-14">
        <SectionHead title="Gifting for every moment" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {THEMES.map(([I, t, d]) => <div key={t} className="bg-mist p-6"><I className="w-8 h-8 mb-4" strokeWidth={1.4} /><h3 className="h-display text-lg">{t}</h3><p className="text-sm text-neutral-600 mt-2">{d}</p></div>)}
        </div>
      </Wrap>

      <Wrap><SectionHead title="Corporate picks" sub="Tech organisers, messenger bags, backpacks and desk essentials" /><ProductRow products={picks} /></Wrap>

      <section id="enquire" className="mt-16 bg-mist py-14">
        <Wrap className="grid md:grid-cols-2 gap-10">
          <div><h2 className="h-display text-3xl">Talk to our gifting team</h2><p className="text-sm text-neutral-600 mt-3 max-w-sm">Tell us about your team size and occasion. We'll send curated options and bulk pricing.</p><p className="text-sm mt-6">corporate@cosmora.example</p></div>
          {res ? <div className="bg-white p-8"><p className="font-bold text-lg">Request received ✓</p><p className="text-sm text-neutral-600 mt-2">{res}</p></div> : (
            <form onSubmit={submit} className="bg-white p-6 sm:p-8 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4"><div><label className="label">Name</label><input required className="field" value={f.name} onChange={set('name')} /></div><div><label className="label">Company email</label><input required type="email" className="field" value={f.email} onChange={set('email')} /></div></div>
              <div className="grid sm:grid-cols-2 gap-4"><div><label className="label">Company name</label><input required className="field" value={f.company} onChange={set('company')} /></div><div><label className="label">Contact</label><input className="field" value={f.phone} onChange={set('phone')} /></div></div>
              <div><label className="label">Quantity</label><select className="field" value={f.quantity} onChange={set('quantity')}>{['10-50', '50-100', '100-500', '500+'].map((q) => <option key={q}>{q}</option>)}</select></div>
              <div><label className="label">Ask us anything ({f.message.length}/300)</label><textarea maxLength={300} rows={3} className="field" value={f.message} onChange={set('message')} /></div>
              {err && <p className="text-sm text-red-600">{err}</p>}
              <button className="btn-dark w-full">Submit</button>
            </form>
          )}
        </Wrap>
      </section>
    </div>
  );
}

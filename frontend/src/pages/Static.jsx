import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Wrap } from '../components/Section';

const FAQ = [
  ['How long does delivery take?', 'Orders are delivered in 3–5 business days across most pincodes. Shipping is free above ₹999.'],
  ['What is the return policy?', 'You can return unused products in original packaging within 30 days for a refund or exchange.'],
  ['Is there a warranty?', 'Every product carries a 6-month warranty against manufacturing defects.'],
  ['Which payment methods are accepted?', 'This is a demo storefront with a dummy gateway: UPI, Card and Cash on Delivery are simulated.'],
  ['How do I track my order?', 'Log in and open My Orders in your account to see status and order details.'],
];
const BLOG = [
  ['The Celebrated Stack Ecosystem Arrives for Samsung', 'Product'],
  ['The Art of Tech Organisation: Meet the Trio', 'Product'],
  ['How to Get the Best Out of Your Loop Powerbank', 'Product'],
  ['Portable, Foldable or Adjustable? Picking the Right Laptop Stand for Bed Use', 'Product'],
  ['Minimal Travel Wallet Ideas for People Who Hate Carrying Too Much', 'Culture'],
];
const PAGES = {
  'about-us': ['About COSMORA', ['COSMORA is a design-led brand for everyday carry: tech accessories, bags and work essentials made to look good and last.', 'This storefront is a full-stack MERN demo modelled on the structure of DailyObjects, with product data scraped from their public pages for learning purposes.']],
  stores: ['Find a Store', ['Store locator coming soon. In the meantime, shop everything online with free shipping above ₹999.']],
  news: ['News', ['COSMORA in the news — press coverage will appear here.']],
  'contact-us': ['Contact Us', ['Email: support@cosmora.example', 'Phone: +91 00000 00000 (Mon–Sat, 10am–6pm)', 'Corporate gifting: corporate@cosmora.example']],
  'terms-of-use': ['Terms Of Use', ['This is a demo storefront. No real payments are processed and no real orders are shipped.', 'Product names, images and prices shown are sourced from DailyObjects for demonstration only and belong to their respective owners.']],
  'warranty-policy': ['Warranty Policy', ['All products carry a 6-month warranty against manufacturing defects. Normal wear and tear, misuse and accidental damage are not covered.']],
  'privacy-and-security-policy': ['Privacy & Security Policy', ['Account data in this demo is stored locally on the server (or in your browser in offline mode). Passwords are hashed on the server. Do not enter real payment details.']],
};

export default function Static({ page }) {
  const [open, setOpen] = useState(0);
  if (page === 'faqs') return (
    <Wrap className="py-10 max-w-3xl"><h1 className="h-display text-3xl sm:text-4xl mb-6">FAQs</h1>
      <div className="divide-y border-y">{FAQ.map(([q, a], i) => (
        <div key={q}><button onClick={() => setOpen(open === i ? -1 : i)} className="w-full flex justify-between items-center py-4 text-left font-semibold text-sm">{q}<ChevronDown className={`w-4 h-4 shrink-0 transition ${open === i ? 'rotate-180' : ''}`} /></button>{open === i && <p className="pb-4 text-sm text-neutral-600">{a}</p>}</div>))}</div></Wrap>
  );
  if (page === 'blog') return (
    <Wrap className="py-10"><h1 className="h-display text-3xl sm:text-4xl mb-6">Blog</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{BLOG.map(([t, c]) => <article key={t} className="border p-6 min-h-[160px] flex flex-col justify-between"><p className="text-[10px] font-bold uppercase tracking-[0.2em] text-accent">{c}</p><h2 className="font-bold mt-4">{t}</h2></article>)}</div></Wrap>
  );
  const [title, paras] = PAGES[page] || ['Page', []];
  return <Wrap className="py-10 max-w-3xl"><h1 className="h-display text-3xl sm:text-4xl mb-6">{title}</h1><div className="space-y-4 text-neutral-700">{paras.map((p) => <p key={p}>{p}</p>)}</div></Wrap>;
}

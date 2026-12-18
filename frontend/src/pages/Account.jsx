import React, { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom';
import { Heart, HelpCircle, LogOut, MapPin, Package, User } from 'lucide-react';
import Img from '../components/Img';
import ProductCard from '../components/ProductCard';
import { Wrap } from '../components/Section';
import { useStore } from '../context/Store';
import { inr } from '../lib/catalog';

const TABS = [['profile', 'Profile Details', User], ['orders', 'My Orders', Package], ['wishlist', 'Wishlist', Heart], ['addresses', 'Saved Addresses', MapPin], ['help', 'Help & Support', HelpCircle]];

export default function Account() {
  const { tab = 'profile' } = useParams();
  const nav = useNavigate();
  const { user, orders, logout, setAuthOpen, all, updateProfile, addAddress, removeAddress } = useStore();

  if (!user) return (
    <Wrap className="py-24 text-center max-w-md">
      <User className="w-12 h-12 mx-auto text-neutral-300" strokeWidth={1.2} />
      <h1 className="h-display text-3xl mt-4">My Account</h1>
      <p className="text-sm text-neutral-500 mt-2">Log in to view your orders, wishlist and saved addresses.</p>
      <button onClick={() => setAuthOpen(true)} className="btn-dark mt-6">Login / Sign up</button>
    </Wrap>
  );

  return (
    <Wrap className="py-8">
      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        <aside>
          <div className="bg-ink text-white p-6">
            <div className="w-14 h-14 rounded-full bg-white text-ink flex items-center justify-center h-display text-2xl">{user.name[0]}</div>
            <p className="font-bold mt-3">{user.name}</p><p className="text-xs text-neutral-400 break-all">{user.email}</p>
          </div>
          <nav className="border border-t-0 divide-y">
            {TABS.map(([k, l, I]) => (
              <NavLink key={k} to={`/account/${k}`} className={({ isActive }) => `flex items-center gap-3 px-5 py-3.5 text-sm font-medium ${isActive || tab === k ? 'bg-mist font-bold' : 'hover:bg-mist'}`}><I className="w-4 h-4" />{l}{k === 'orders' && <span className="ml-auto text-xs text-neutral-400">{orders.length}</span>}{k === 'wishlist' && <span className="ml-auto text-xs text-neutral-400">{user.wishlist.length}</span>}</NavLink>
            ))}
            <button onClick={() => { logout(); nav('/'); }} className="flex items-center gap-3 px-5 py-3.5 text-sm font-medium text-red-600 w-full hover:bg-mist"><LogOut className="w-4 h-4" />Logout</button>
          </nav>
        </aside>

        <section className="min-w-0">
          {tab === 'profile' && <Profile user={user} save={updateProfile} stats={{ orders: orders.length, wish: user.wishlist.length, addr: user.addresses.length }} />}
          {tab === 'orders' && <Orders orders={orders} />}
          {tab === 'wishlist' && <Wishlist items={all.filter((p) => user.wishlist.includes(p._id))} />}
          {tab === 'addresses' && <Addresses user={user} add={addAddress} remove={removeAddress} />}
          {tab === 'help' && <Help />}
        </section>
      </div>
    </Wrap>
  );
}

const H = ({ children }) => <h1 className="h-display text-2xl sm:text-3xl mb-6">{children}</h1>;

function Profile({ user, save, stats }) {
  const [f, setF] = useState({ name: user.name, phone: user.phone || '', gender: user.gender || '', dob: user.dob || '' });
  useEffect(() => { setF({ name: user.name, phone: user.phone || '', gender: user.gender || '', dob: user.dob || '' }); }, [user]);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div>
      <H>Profile Details</H>
      <div className="grid grid-cols-3 gap-3 mb-8">{[['Orders', stats.orders], ['Wishlist', stats.wish], ['Addresses', stats.addr]].map(([l, n]) => <div key={l} className="bg-mist p-4 text-center"><p className="text-2xl font-extrabold">{n}</p><p className="text-[11px] uppercase tracking-wider text-neutral-500">{l}</p></div>)}</div>
      <form onSubmit={(e) => { e.preventDefault(); save(f); }} className="grid sm:grid-cols-2 gap-5 max-w-2xl">
        <div><label className="label">Full name</label><input className="field" value={f.name} onChange={set('name')} required /></div>
        <div><label className="label">Email</label><input className="field bg-mist" value={user.email} disabled /></div>
        <div><label className="label">Mobile number</label><input className="field" value={f.phone} onChange={set('phone')} /></div>
        <div><label className="label">Gender</label><select className="field" value={f.gender} onChange={set('gender')}><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
        <div><label className="label">Date of birth</label><input type="date" className="field" value={f.dob} onChange={set('dob')} /></div>
        <div><label className="label">Member since</label><input className="field bg-mist" disabled value={new Date(user.createdAt).toLocaleDateString('en-IN', { dateStyle: 'medium' })} /></div>
        <div className="sm:col-span-2"><button className="btn-dark">Save changes</button></div>
      </form>
    </div>
  );
}

function Orders({ orders }) {
  const { addToCart } = useStore();
  return (
    <div>
      <H>My Orders</H>
      {orders.length === 0 ? (
        <div className="bg-mist p-12 text-center"><p className="font-bold">No orders yet</p><p className="text-sm text-neutral-500 mt-1">When you place an order it will show up here.</p><Link to="/bestsellers" className="btn-dark mt-5">Shop bestsellers</Link></div>
      ) : (
        <div className="space-y-5">{orders.map((o) => (
          <div key={o.id} className="border">
            <div className="bg-mist px-5 py-3 flex flex-wrap gap-x-8 gap-y-1 text-xs">
              <div><p className="text-neutral-500">Order ID</p><p className="font-bold font-mono">{o.id}</p></div>
              <div><p className="text-neutral-500">Placed on</p><p className="font-bold">{new Date(o.date).toLocaleDateString('en-IN', { dateStyle: 'medium' })}</p></div>
              <div><p className="text-neutral-500">Total</p><p className="font-bold">{inr(o.total)}</p></div>
              <div><p className="text-neutral-500">Payment</p><p className="font-bold">{o.paymentMethod}</p></div>
              <span className="ml-auto self-center bg-accent text-white px-2.5 py-1 font-bold uppercase tracking-wider text-[10px]">{o.status}</span>
            </div>
            <div className="divide-y">{o.items.map((i) => (
              <div key={i._id} className="flex gap-4 p-4 items-center">
                <div className="w-16 h-20 bg-mist shrink-0"><Img src={i.image} alt={i.name} className="w-full h-full object-contain p-1 mix-blend-multiply" /></div>
                <div className="flex-1 min-w-0"><p className="text-sm font-medium line-clamp-2">{i.name}</p><p className="text-xs text-neutral-500">Qty {i.qty} • {inr(i.price)}</p></div>
                <button onClick={() => addToCart(i, 1)} className="btn-line !py-2 !px-4 hidden sm:inline-flex">Buy again</button>
              </div>))}</div>
            {o.address && <p className="px-5 py-3 text-xs text-neutral-500 border-t">Delivering to: {o.address}</p>}
          </div>))}</div>
      )}
    </div>
  );
}

function Wishlist({ items }) {
  return (
    <div><H>Wishlist</H>
      {items.length === 0 ? <div className="bg-mist p-12 text-center"><p className="font-bold">Your wishlist is empty</p><p className="text-sm text-neutral-500 mt-1">Tap the heart on any product to save it.</p></div>
        : <div className="grid grid-cols-2 md:grid-cols-3 gap-4">{items.map((p) => <ProductCard key={p._id} product={p} />)}</div>}
    </div>
  );
}

function Addresses({ user, add, remove }) {
  const blank = { name: user.name, phone: user.phone || '', line1: '', city: '', state: '', pincode: '', type: 'Home' };
  const [f, setF] = useState(blank); const [show, setShow] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <div><H>Saved Addresses</H>
      <div className="grid sm:grid-cols-2 gap-4">
        {user.addresses.map((a) => (
          <div key={a.id} className="border p-5 text-sm"><span className="text-[10px] font-bold uppercase tracking-wider bg-mist px-2 py-0.5">{a.type}</span>
            <p className="font-bold mt-2">{a.name}</p><p className="text-neutral-600">{a.line1}<br />{a.city}, {a.state} {a.pincode}</p><p className="text-neutral-600 mt-1">{a.phone}</p>
            <button onClick={() => remove(a.id)} className="text-xs text-red-600 font-bold mt-3 underline">Remove</button></div>))}
        {!show && <button onClick={() => setShow(true)} className="border border-dashed p-5 text-sm font-bold text-neutral-500 hover:border-ink hover:text-ink min-h-[120px]">+ Add new address</button>}
      </div>
      {show && (
        <form onSubmit={async (e) => { e.preventDefault(); await add(f); setF(blank); setShow(false); }} className="mt-6 grid sm:grid-cols-2 gap-4 max-w-2xl border p-6">
          <div><label className="label">Name</label><input required className="field" value={f.name} onChange={set('name')} /></div>
          <div><label className="label">Mobile</label><input required className="field" value={f.phone} onChange={set('phone')} /></div>
          <div className="sm:col-span-2"><label className="label">Address</label><input required className="field" value={f.line1} onChange={set('line1')} placeholder="House no, street, area" /></div>
          <div><label className="label">City</label><input required className="field" value={f.city} onChange={set('city')} /></div>
          <div><label className="label">State</label><input required className="field" value={f.state} onChange={set('state')} /></div>
          <div><label className="label">Pincode</label><input required className="field" value={f.pincode} onChange={set('pincode')} /></div>
          <div><label className="label">Type</label><select className="field" value={f.type} onChange={set('type')}><option>Home</option><option>Work</option><option>Other</option></select></div>
          <div className="sm:col-span-2 flex gap-3"><button className="btn-dark">Save address</button><button type="button" onClick={() => setShow(false)} className="btn-line">Cancel</button></div>
        </form>)}
    </div>
  );
}

function Help() {
  return (
    <div><H>Help & Support</H>
      <div className="grid sm:grid-cols-2 gap-4">{[['FAQs', '/faqs', 'Orders, shipping, returns and more'], ['Warranty Policy', '/warranty-policy', '6-month warranty details'], ['Contact Us', '/contact-us', 'Talk to our support team'], ['Terms Of Use', '/terms-of-use', 'Store terms and conditions']].map(([t, to, d]) => (
        <Link key={t} to={to} className="border p-5 hover:border-ink transition"><p className="font-bold">{t}</p><p className="text-xs text-neutral-500 mt-1">{d}</p></Link>))}</div>
    </div>
  );
}

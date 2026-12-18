import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { X, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/Store';
import { api } from '../lib/api';
import { inr } from '../lib/catalog';

export default function CheckoutModal() {
  const { checkoutTotal, setCheckoutTotal, cart, clearCart, user, refreshAccount } = useStore();
  const [f, setF] = useState({ name: '', email: '', phone: '', address: '' });
  const [pay, setPay] = useState('UPI');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (user) {
      const a = user.addresses?.[0];
      setF((p) => ({ ...p, name: user.name, email: user.email, phone: user.phone || '', address: a ? `${a.line1}, ${a.city}, ${a.state} ${a.pincode}` : p.address }));
    }
  }, [user, checkoutTotal]);
  if (checkoutTotal === null) return null;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const close = () => { setDone(null); setCheckoutTotal(null); };

  const submit = async (e) => {
    e.preventDefault(); setBusy(true); setErr('');
    try {
      const d = await api('POST', '/api/checkout', { customer: f, address: f.address, items: cart, total: checkoutTotal, paymentMethod: pay });
      setDone(d); clearCart(); refreshAccount();
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4" onClick={close}>
      <div className="bg-white max-w-md w-full p-6 sm:p-8 relative max-h-[92vh] overflow-y-auto fade-in" onClick={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute top-4 right-4"><X className="w-5 h-5" /></button>
        {done ? (
          <div className="text-center py-6 space-y-4">
            <CheckCircle2 className="w-14 h-14 text-accent mx-auto" />
            <h3 className="h-display text-2xl">Order confirmed</h3>
            <p className="text-sm text-neutral-600">{done.message}</p>
            <div className="bg-mist p-3 text-xs font-mono">Order ID: <strong>{done.orderId}</strong></div>
            {user && <Link to="/account/orders" onClick={close} className="btn-line w-full">View my orders</Link>}
            <button onClick={close} className="btn-dark w-full">Continue shopping</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <div><span className="text-[11px] font-bold uppercase tracking-widest text-accent">Dummy payment gateway</span><h3 className="h-display text-xl mt-0.5">Checkout</h3></div>
            {!user && <p className="text-xs bg-mist p-2.5">Checking out as guest. Log in to save this order to your account.</p>}
            <div><label className="label">Full name</label><input required className="field" value={f.name} onChange={set('name')} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Email</label><input required type="email" className="field" value={f.email} onChange={set('email')} /></div>
              <div><label className="label">Mobile</label><input required className="field" value={f.phone} onChange={set('phone')} /></div>
            </div>
            <div><label className="label">Delivery address</label><textarea required rows={2} className="field" value={f.address} onChange={set('address')} placeholder="House no, street, city, state, pincode" /></div>
            <div>
              <label className="label">Payment method</label>
              <div className="grid grid-cols-3 gap-2">{['UPI', 'Card', 'COD'].map((m) => (
                <button type="button" key={m} onClick={() => setPay(m)} className={`py-2.5 text-xs font-bold border ${pay === m ? 'bg-ink text-white border-ink' : 'border-neutral-300'}`}>{m}</button>
              ))}</div>
            </div>
            {err && <p className="text-sm text-red-600">{err}</p>}
            <button disabled={busy} className="btn-dark w-full">{busy ? 'Processing…' : `Pay ${inr(checkoutTotal)} (dummy)`}</button>
          </form>
        )}
      </div>
    </div>
  );
}

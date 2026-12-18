import React from 'react';
import { Link } from 'react-router-dom';
import { X, Trash2, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/Store';
import Img from './Img';
import { inr } from '../lib/catalog';

export default function CartDrawer() {
  const { cartOpen, setCartOpen, cart, updateQty, removeFromCart, setCheckoutTotal } = useStore();
  if (!cartOpen) return null;
  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const mrp = cart.reduce((s, i) => s + (i.originalPrice || i.price) * i.qty, 0);
  const shipping = subtotal > 999 || subtotal === 0 ? 0 : 99;
  const total = subtotal + shipping;
  const close = () => setCartOpen(false);
  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex justify-end" onClick={close}>
      <div className="bg-white w-full max-w-md h-full flex flex-col fade-in" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 h-16 border-b">
          <h3 className="h-display text-lg flex items-center gap-2"><ShoppingBag className="w-5 h-5" /> My Bag ({cart.length})</h3>
          <button onClick={close}><X className="w-5 h-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          {cart.length === 0 ? (
            <div className="py-24 text-center space-y-4">
              <p className="font-semibold">Your bag is empty</p>
              <Link to="/bestsellers" onClick={close} className="btn-dark">Shop Bestsellers</Link>
            </div>
          ) : cart.map((i) => (
            <div key={i._id} className="flex gap-4 py-4 border-b">
              <Link to={`/${i.slug}/dp`} onClick={close} className="w-20 h-24 bg-mist shrink-0"><Img src={i.image} alt={i.name} className="w-full h-full object-contain p-1 mix-blend-multiply" /></Link>
              <div className="flex-1 min-w-0">
                <h4 className="text-[13px] font-medium line-clamp-2">{i.name}</h4>
                <p className="text-xs text-neutral-500 mt-0.5">{i.color}</p>
                <div className="flex items-center justify-between mt-3">
                  <div className="flex items-center border text-xs">
                    <button onClick={() => updateQty(i._id, -1)} className="px-2.5 py-1 font-bold">−</button>
                    <span className="px-2 font-semibold">{i.qty}</span>
                    <button onClick={() => updateQty(i._id, 1)} className="px-2.5 py-1 font-bold">+</button>
                  </div>
                  <span className="font-bold text-sm">{inr(i.price * i.qty)}</span>
                </div>
              </div>
              <button onClick={() => removeFromCart(i._id)} className="text-neutral-400 hover:text-red-600 self-start"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
        <div className="border-t px-6 py-5 space-y-3 text-sm">
          <div className="flex justify-between text-neutral-500"><span>Bag total (MRP)</span><span>{inr(mrp)}</span></div>
          {mrp > subtotal && <div className="flex justify-between text-accent font-semibold"><span>Discount</span><span>− {inr(mrp - subtotal)}</span></div>}
          <div className="flex justify-between text-neutral-500"><span>Shipping</span><span>{shipping === 0 ? 'FREE' : inr(shipping)}</span></div>
          <div className="flex justify-between font-extrabold text-base pt-2 border-t"><span>Total</span><span>{inr(total)}</span></div>
          <button disabled={!cart.length} onClick={() => { close(); setCheckoutTotal(total); }} className="btn-dark w-full">Checkout</button>
        </div>
      </div>
    </div>
  );
}

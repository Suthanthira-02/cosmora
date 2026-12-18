import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, get, getToken, setToken } from '../lib/api';
import { catalog as bundled } from '../lib/catalog';

const Ctx = createContext(null);
export const useStore = () => useContext(Ctx);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };

export function StoreProvider({ children }) {
  const [all, setAll] = useState(bundled);
  const [cart, setCart] = useState(() => read('cosmora_cart', []));
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutTotal, setCheckoutTotal] = useState(null);
  const [user, setUser] = useState(null);
  const [orders, setOrders] = useState([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => { get('/api/products').then((d) => Array.isArray(d) && d.length && setAll(d)).catch(() => {}); }, []);
  useEffect(() => { try { localStorage.setItem('cosmora_cart', JSON.stringify(cart)); } catch {} }, [cart]);
  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(''), 2200); return () => clearTimeout(t); } }, [toast]);

  const refreshAccount = useCallback(async () => {
    if (!getToken()) { setUser(null); setOrders([]); return; }
    try { const d = await get('/api/account'); setUser(d.user); setOrders(d.orders || []); }
    catch { setToken(''); setUser(null); setOrders([]); }
  }, []);
  useEffect(() => { refreshAccount(); }, [refreshAccount]);

  const authenticate = async (mode, form) => {
    const d = await api('POST', `/api/auth/${mode}`, form);
    setToken(d.token); await refreshAccount(); setAuthOpen(false); setToast(`Welcome, ${d.user.name.split(' ')[0]}!`);
  };
  const logout = () => { setToken(''); setUser(null); setOrders([]); setToast('Logged out'); };
  const updateProfile = async (p) => { const d = await api('PUT', '/api/account', p); setUser(d.user); setToast('Profile saved'); };
  const addAddress = async (a) => { const d = await api('POST', '/api/account/addresses', a); setUser(d.user); };
  const removeAddress = async (id) => { const d = await api('DELETE', `/api/account/addresses/${id}`); setUser(d.user); };
  const toggleWishlist = async (pid) => {
    if (!user) { setAuthOpen(true); setToast('Log in to save favourites'); return; }
    const d = await api('PUT', `/api/account/wishlist/${encodeURIComponent(pid)}`); setUser(d.user);
  };

  const addToCart = (product, qty = 1, open = true) => {
    setCart((prev) => {
      const ex = prev.find((i) => i._id === product._id);
      return ex ? prev.map((i) => (i._id === product._id ? { ...i, qty: i.qty + qty } : i)) : [...prev, { ...product, qty }];
    });
    setToast('Added to bag'); if (open) setCartOpen(true);
  };
  const updateQty = (id, d) => setCart((p) => p.map((i) => (i._id === id ? { ...i, qty: i.qty + d } : i)).filter((i) => i.qty > 0));
  const removeFromCart = (id) => setCart((p) => p.filter((i) => i._id !== id));

  const value = useMemo(() => ({
    all, cart, cartCount: cart.reduce((s, i) => s + i.qty, 0), cartOpen, setCartOpen, addToCart, updateQty, removeFromCart, clearCart: () => setCart([]),
    checkoutTotal, setCheckoutTotal, user, orders, authOpen, setAuthOpen, authenticate, logout, updateProfile, addAddress, removeAddress, toggleWishlist, refreshAccount, toast, setToast,
  }), [all, cart, cartOpen, checkoutTotal, user, orders, authOpen, toast]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

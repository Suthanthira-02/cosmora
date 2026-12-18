import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/Store';

export default function AuthModal() {
  const { authOpen, setAuthOpen, authenticate } = useStore();
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  if (!authOpen) return null;
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await authenticate(mode === 'login' ? 'login' : 'register', f); } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };
  return (
    <div className="fixed inset-0 z-[60] bg-black/50 flex items-center justify-center p-4" onClick={() => setAuthOpen(false)}>
      <div className="bg-white w-full max-w-md p-8 relative fade-in" onClick={(e) => e.stopPropagation()}>
        <button className="absolute top-4 right-4" onClick={() => setAuthOpen(false)}><X className="w-5 h-5" /></button>
        <h3 className="h-display text-2xl">{mode === 'login' ? 'Log in' : 'Create account'}</h3>
        <p className="text-sm text-neutral-500 mt-1">Track orders, save favourites and checkout faster.</p>
        <div className="grid grid-cols-2 mt-6 border-b">
          {['login', 'signup'].map((m) => (
            <button key={m} onClick={() => { setMode(m); setErr(''); }} className={`pb-2 text-xs font-bold uppercase tracking-[0.15em] border-b-2 ${mode === m ? 'border-ink' : 'border-transparent text-neutral-400'}`}>{m === 'login' ? 'Login' : 'Sign up'}</button>
          ))}
        </div>
        <form onSubmit={submit} className="space-y-4 mt-6">
          {mode === 'signup' && <><div><label className="label">Full name</label><input required className="field" value={f.name} onChange={set('name')} /></div>
            <div><label className="label">Mobile</label><input className="field" value={f.phone} onChange={set('phone')} placeholder="10-digit number" /></div></>}
          <div><label className="label">Email</label><input required type="email" className="field" value={f.email} onChange={set('email')} /></div>
          <div><label className="label">Password</label><input required type="password" minLength={6} className="field" value={f.password} onChange={set('password')} /></div>
          {err && <p className="text-sm text-red-600">{err}</p>}
          <button disabled={busy} className="btn-dark w-full">{busy ? 'Please wait…' : mode === 'login' ? 'Login' : 'Create account'}</button>
        </form>
      </div>
    </div>
  );
}

import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, LockKeyhole, UserRound } from 'lucide-react';
import Logo from '../components/Logo';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export default function Auth() {
  const navigate = useNavigate();
  const { user, configured } = useAuth();
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  if (user) return <main className="min-h-screen bg-bg px-5 py-16 text-ink"><div className="mx-auto max-w-md rounded-2xl border hairline bg-surface p-7"><Logo size={84} /><h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight">You are signed in</h1><p className="mt-2 text-sm text-muted">{user.email}</p><button onClick={() => navigate('/app')} className="mt-6 w-full rounded-full bg-accent px-4 py-3 font-semibold text-onaccent">Continue to LightUp</button></div></main>;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true); setMessage('');
    try {
      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({
          email, password, options: { data: { display_name: name.trim() } },
        });
        if (error) throw error;
        setMessage(data.session ? 'Account created. You are signed in.' : 'Account created. Check your email to confirm your address.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate('/app');
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Authentication failed. Please try again.');
    } finally { setBusy(false); }
  }

  return <main className="relative min-h-screen overflow-hidden bg-bg px-5 py-10 text-ink">
    <div className="cine-glow opacity-50" aria-hidden="true" /><div className="relative mx-auto max-w-md">
      <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink"><ArrowLeft size={15} /> Back home</Link>
      <section className="mt-8 panel rounded-2xl p-6 sm:p-8">
        <Logo size={84} />
        <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="mt-2 text-sm text-muted">Sign in to submit and track community lighting reports.</p>
        {!configured ? <p role="alert" className="mt-5 rounded-xl border border-warn/30 bg-warn/10 p-3 text-sm text-warn">Supabase is not configured yet. Add the frontend environment variables to enable accounts.</p> : null}
        <form onSubmit={submit} className="mt-6 space-y-4">
          {mode === 'signup' && <label className="block text-sm">Display name<div className="mt-1 flex items-center gap-2 rounded-xl border hairline bg-surface/60 px-3.5"><UserRound size={16} className="text-muted"/><input required maxLength={60} value={name} onChange={e => setName(e.target.value)} className="w-full bg-transparent py-3 outline-none" placeholder="Your name" /></div></label>}
          <label className="block text-sm">Email<div className="mt-1 flex items-center gap-2 rounded-xl border hairline bg-surface/60 px-3.5"><Mail size={16} className="text-muted"/><input required type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full bg-transparent py-3 outline-none" placeholder="you@example.com" /></div></label>
          <label className="block text-sm">Password<div className="mt-1 flex items-center gap-2 rounded-xl border hairline bg-surface/60 px-3.5"><LockKeyhole size={16} className="text-muted"/><input required minLength={8} type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} value={password} onChange={e => setPassword(e.target.value)} className="w-full bg-transparent py-3 outline-none" placeholder="At least 8 characters" /></div></label>
          {message && <p role="status" className="rounded-lg bg-ink/5 p-3 text-sm text-muted">{message}</p>}
          <button disabled={!configured || busy} className="w-full rounded-full bg-accent px-4 py-3 font-semibold text-onaccent transition-all duration-500 hover:shadow-[0_0_32px_-4px_rgb(var(--glow)/.7)] disabled:opacity-50">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
        </form>
        <p className="mt-5 text-center text-sm text-muted">{mode === 'login' ? "Don't have an account?" : 'Already registered?'}{' '}<button onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setMessage(''); }} className="font-semibold text-accent">{mode === 'login' ? 'Sign up' : 'Sign in'}</button></p>
      </section>
    </div>
  </main>;
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import Logo from './Logo';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const links = [['Features', '#solution'], ['How it works', '#how-it-works'], ['Technology', '#technology']];

// Minimal, always-dark bar so it reads over the cinematic hero in both themes.
export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-30 border-b border-white/5 bg-[#080808]/70 text-white backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-2 md:px-8">
        <Link to="/" aria-label="LightUp home" className="shrink-0"><Logo size={58} /></Link>
        <nav aria-label="Primary" className="hidden gap-12 text-[15px] font-bold uppercase tracking-[0.1em] md:flex">
          {links.map(([l, h]) => <a key={l} href={h} className="relative py-1 text-gold-soft/80 transition-colors hover:text-gold after:absolute after:inset-x-0 after:-bottom-0.5 after:h-px after:origin-left after:scale-x-0 after:bg-gold after:transition-transform after:duration-500 hover:after:scale-x-100">{l}</a>)}
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 text-white/80 transition hover:border-gold/60 hover:text-gold">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <Link to="/app" className="hidden h-11 items-center rounded-full bg-gold px-5 text-sm font-semibold text-black transition-shadow duration-500 hover:shadow-[0_0_32px_-4px_rgba(255,202,69,.8)] sm:inline-flex">Open app</Link>
          <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 md:hidden">{open ? <X size={18} /> : <Menu size={18} />}</button>
        </div>
      </div>
      {open && (
        <nav aria-label="Mobile" className="border-t border-white/5 px-5 pb-6 pt-3 md:hidden">
          {[...links, ['Open app', '/app']].map(([l, h]) => h.startsWith('#')
            ? <a key={l} href={h} onClick={() => setOpen(false)} className="block border-b border-white/5 py-4 font-display text-2xl font-bold uppercase tracking-tight">{l}</a>
            : <Link key={l} to={h} className="block py-4 font-display text-2xl font-bold uppercase tracking-tight text-gold">{l}</Link>)}
        </nav>
      )}
    </header>
  );
}

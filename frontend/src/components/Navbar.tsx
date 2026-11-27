import { Link } from 'react-router-dom';
import Logo from './Logo';
import Button from './Button';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function Navbar() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="sticky top-0 z-20 border-b border-ink/10 bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link to="/" aria-label="LIGHTUP home"><Logo size={26} /></Link>
        <nav className="hidden gap-7 text-sm text-muted md:flex">
          <a href="#solution" className="hover:text-ink">Features</a>
          <a href="#how-it-works" className="hover:text-ink">How it works</a>
          <a href="#technology" className="hover:text-ink">Technology</a>
        </nav>
        <div className="flex items-center gap-2">
          <button type="button" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-ink/10 text-ink transition hover:bg-ink/5 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent">
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <Button to="/app">Open app</Button>
        </div>
      </div>
    </header>
  );
}

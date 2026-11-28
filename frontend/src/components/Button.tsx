import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

type Props = { to: string; variant?: 'primary' | 'ghost'; children: ReactNode };

// Handles in-app routes (/app) and on-page anchors (#how-it-works).
export default function Button({ to, variant = 'primary', children }: Props) {
  const base = 'group relative inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold transition-all duration-500 ease-lux focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg';
  const style = variant === 'primary'
    ? 'bg-accent text-onaccent hover:shadow-[0_0_36px_-4px_rgb(255_202_69/0.7)] hover:brightness-110'
    : 'border border-accent/40 text-ink hover:border-accent hover:bg-accent/10';
  const cls = `${base} ${style}`;
  return to.startsWith('#')
    ? <a href={to} className={cls}>{children}</a>
    : <Link to={to} className={cls}>{children}</Link>;
}

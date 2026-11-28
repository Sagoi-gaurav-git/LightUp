import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

type Props = { to: string; variant?: 'primary' | 'ghost'; children: ReactNode };

// Handles in-app routes (/app) and on-page anchors (#how-it-works).
export default function Button({ to, variant = 'primary', children }: Props) {
  const base = 'inline-flex items-center justify-center rounded-lg px-5 py-3 text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-accent';
  const style = variant === 'primary'
    ? 'bg-accent text-black hover:bg-yellow-300'
    : 'border border-ink/15 text-ink hover:bg-ink/5';
  const cls = `${base} ${style}`;
  return to.startsWith('#')
    ? <a href={to} className={cls}>{children}</a>
    : <Link to={to} className={cls}>{children}</Link>;
}

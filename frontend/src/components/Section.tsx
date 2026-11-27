import type { ReactNode } from 'react';

type Props = { id?: string; eyebrow?: string; title: string; intro?: string; children?: ReactNode; alt?: boolean };

// Shared wrapper so every landing section has identical spacing and headings.
export default function Section({ id, eyebrow, title, intro, children, alt }: Props) {
  return (
    <section id={id} className={alt ? 'bg-surface/40' : ''}>
      <div className="mx-auto max-w-6xl px-5 py-20 md:py-24">
        {eyebrow && <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-accent">{eyebrow}</p>}
        <h2 className="max-w-2xl text-3xl font-bold tracking-tight md:text-4xl">{title}</h2>
        {intro && <p className="mt-4 max-w-2xl text-muted">{intro}</p>}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </section>
  );
}

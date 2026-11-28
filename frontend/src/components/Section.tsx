import type { ReactNode } from 'react';

type Props = { id?: string; eyebrow?: string; title: string; intro?: string; children?: ReactNode; alt?: boolean };

// Editorial section: a narrow label column, then a large headline. One wrapper keeps spacing identical everywhere.
export default function Section({ id, eyebrow, title, intro, children, alt }: Props) {
  return (
    <section id={id} className={`relative border-t hairline ${alt ? 'bg-surface/40' : ''}`}>
      <div className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-36">
        <div className="grid gap-6 md:grid-cols-12 md:gap-10">
          {eyebrow && <p data-sc-in className="meta sec-eyebrow text-accent md:col-span-3 md:pt-3">{eyebrow}</p>}
          <div className={eyebrow ? 'md:col-span-9' : 'md:col-span-12'}>
            <h2 data-sc-kinetic className="font-display text-[clamp(2rem,4.8vw,4.4rem)] font-extrabold leading-[0.98] tracking-[-0.03em]">{title}</h2>
            {intro && <p data-sc-in className="mt-7 max-w-2xl text-lg leading-relaxed text-muted md:text-xl">{intro}</p>}
          </div>
        </div>
        {children && <div className="mt-14 md:mt-20">{children}</div>}
      </div>
    </section>
  );
}

import { useEffect, useState } from 'react';

// Right-edge section ticks (Dezea-style). Pure navigation aid: each tick scrolls to its section.
export default function TickNav({ rootSelector = 'main > *' }: { rootSelector?: string }) {
  const [els, setEls] = useState<HTMLElement[]>([]);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const list = Array.from(document.querySelectorAll<HTMLElement>(rootSelector));
    setEls(list);
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) setActive(list.indexOf(e.target as HTMLElement)); }), { rootMargin: '-45% 0px -50% 0px' });
    list.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, [rootSelector]);
  if (els.length < 2) return null;
  return (
    <nav aria-label="Page sections" className="fixed right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-end gap-2.5 lg:flex">
      {els.map((el, i) => (
        <button key={i} type="button" aria-label={`Go to section ${i + 1}`} aria-current={i === active}
          onClick={() => el.scrollIntoView({ behavior: 'smooth' })} className="group flex h-3 items-center">
          <span className={`block h-px bg-gold transition-all duration-500 ease-lux ${i === active ? 'w-8 opacity-100' : 'w-4 opacity-40 group-hover:w-6 group-hover:opacity-80'}`} />
        </button>
      ))}
    </nav>
  );
}

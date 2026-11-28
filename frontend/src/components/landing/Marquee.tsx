// Slow tagline strip (the logo's own tagline), like Dezea's running text band.
export default function Marquee() {
  const t = 'Illuminate Women’s Safety';
  const row = Array.from({ length: 8 }, (_, i) => <span key={i} className="flex items-center gap-10 pr-10">{t}<i className="h-1.5 w-1.5 rotate-45 bg-gold" /></span>);
  return (
    <div className="marquee cine border-y hairline py-5 font-display text-xl font-extrabold uppercase tracking-tight text-gold-soft/80 md:text-3xl" aria-hidden="true">
      <div className="marquee-track">{row}{row}</div>
    </div>
  );
}

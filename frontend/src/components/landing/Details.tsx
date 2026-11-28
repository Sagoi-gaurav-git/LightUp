import Section from '../Section';
import Button from '../Button';
import { Link } from 'react-router-dom';

const tech = [
  ['React + TypeScript', 'Typed, component-based interface'],
  ['MapLibre + OpenStreetMap', 'Open-source maps and street data'],
  ['OpenRouteService', 'Pedestrian route geometries'],
  ['Python + computer vision', 'Photo classification service'],
  ['Supabase + PostGIS', 'Geospatial database and auth'],
];

export function Demo() {
  return (
    <Section eyebrow="Product demonstration" title="See the working app, not a mockup.">
      <div data-sc-in className="border border-dashed border-accent/30 p-8 text-muted md:p-12">
        <p className="max-w-2xl text-lg">Screenshots will be added here only when the matching features are built and running. Until then, the live app is the demonstration.</p>
        <div className="mt-8"><Button to="/app">Open the app</Button></div>
      </div>
    </Section>
  );
}

export function Technology() {
  return (
    <Section id="technology" eyebrow="Technology" title="Built on open, well-understood tools." alt>
      <ul data-sc-stagger className="border-t hairline">
        {tech.map(([n, d]) => (
          <li key={n} data-sc-in data-sc-spotlight className="flex flex-col justify-between gap-2 border-b hairline py-6 md:flex-row md:items-baseline">
            <p className="font-display text-2xl font-bold tracking-tight md:text-3xl">{n}</p><p className="meta text-muted">{d}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}

export function Community() {
  return (
    <Section eyebrow="Community participation" title="Reports become hazards only after people confirm them."
      intro="Anyone can submit a report with a location, a description, and an optional photo. New reports start as unverified. Other users can confirm or dispute them, and only verified reports affect route scores. Each person can verify a report once." />
  );
}

export function Impact() {
  return (
    <Section eyebrow="Impact and vision" title="Make street conditions visible." alt
      intro="LIGHTUP aims to help people choose walking routes with better information, and to give communities a shared, structured record of infrastructure problems. It is a prototype. It makes no safety guarantees and no claims about measured real-world impact." />
  );
}

export function FinalCTA() {
  return (
    <section className="cine grain border-t hairline">
      <div className="cine-glow" /><div className="cone opacity-70" />
      <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start gap-12 px-5 py-28 md:flex-row md:items-end md:justify-between md:px-8 md:py-44">
        <h2 data-sc-kinetic className="display display-md max-w-[14ch]" style={{ color: '#FFF2B0' }}>Make Every Street More Informed.</h2>
        <Link to="/app" data-sc-magnet="0.25" className="grid h-40 w-40 shrink-0 place-items-center rounded-full border border-gold/50 text-center font-display text-lg font-semibold uppercase leading-tight text-gold transition-all duration-700 ease-lux hover:bg-gold hover:text-black hover:shadow-[0_0_80px_-10px_rgba(255,202,69,.8)]">Start Exploring<br />LIGHTUP</Link>
      </div>
    </section>
  );
}

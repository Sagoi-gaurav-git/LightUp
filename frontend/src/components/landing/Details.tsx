import Section from '../Section';
import Button from '../Button';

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
      <div className="rounded-xl border border-dashed border-ink/20 p-8 text-muted">
        <p>Screenshots will be added here only when the matching features are built and running. Until then, the live app is the demonstration.</p>
        <div className="mt-5"><Button to="/app">Open the app</Button></div>
      </div>
    </Section>
  );
}

export function Technology() {
  return (
    <Section id="technology" eyebrow="Technology" title="Built on open, well-understood tools." alt>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {tech.map(([n, d]) => (
          <li key={n} className="rounded-xl border border-ink/10 bg-surface p-4">
            <p className="font-semibold">{n}</p><p className="mt-1 text-sm text-muted">{d}</p>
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
    <section className="mx-auto max-w-6xl px-5 py-24 text-center">
      <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Make Every Street More Informed.</h2>
      <div className="mt-8"><Button to="/app">Start Exploring LIGHTUP</Button></div>
    </section>
  );
}

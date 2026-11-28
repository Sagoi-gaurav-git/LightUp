import Section from '../Section';

const steps = [
  ['Select your destination', 'Search for a place or set your start manually.'],
  ['Explore walking routes', 'See the pedestrian routes available between the two points.'],
  ['Compare recorded conditions', 'Review lighting, reports, and how much data is missing for each route.'],
  ['Choose your route', 'Pick the fastest or the condition-prioritised route, with the trade-off explained.'],
];

export default function HowItWorks() {
  return (
    <Section id="how-it-works" eyebrow="How it works" title="From destination to decision in four steps." alt>
      <ol className="grid gap-4 md:grid-cols-4">
        {steps.map(([t, d], i) => (
          <li key={t} className="rounded-xl border border-ink/10 bg-surface p-5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-accent font-bold text-black">{i + 1}</span>
            <h3 className="mt-4 font-semibold">{t}</h3>
            <p className="mt-2 text-sm text-muted">{d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

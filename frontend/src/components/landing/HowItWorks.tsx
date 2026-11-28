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
      <ol data-sc-stagger className="grid gap-px md:grid-cols-4">
        {steps.map(([t, d], i) => (
          <li key={t} data-sc-in className="border-t border-accent/40 pt-6 md:pr-8">
            <span className="font-display text-7xl font-extrabold leading-none text-transparent [-webkit-text-stroke:1px_rgb(var(--color-accent))] md:text-8xl">{i + 1}</span>
            <h3 className="mt-8 font-display text-xl font-bold tracking-tight">{t}</h3>
            <p className="mt-3 text-muted">{d}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

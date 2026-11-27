import { Lightbulb, Footprints, Navigation, Layers, Map, Users, ScanSearch } from 'lucide-react';
import Section from '../Section';
import type { ReactNode } from 'react';

const Card = ({ icon, title, text }: { icon: ReactNode; title: string; text: string }) => (
  <div className="rounded-xl border border-ink/10 bg-surface p-5 transition hover:-translate-y-0.5 hover:border-accent/50">
    <div className="mb-3 text-accent">{icon}</div>
    <h3 className="font-semibold">{title}</h3>
    <p className="mt-2 text-sm text-muted">{text}</p>
  </div>
);
const grid = 'grid gap-4 sm:grid-cols-2 lg:grid-cols-4';

export function Problem() {
  return (
    <Section eyebrow="The problem" title="Navigation apps measure distance. Walking needs more." alt
      intro="Most routing tools optimise for time and distance, and say little about the street itself.">
      <div className={grid}>
        <Card icon={<Lightbulb />} title="Limited lighting information" text="Whether a street is lit is rarely visible when you plan a walk." />
        <Card icon={<Footprints />} title="Uneven pedestrian infrastructure" text="Damaged or missing footpaths are hard to know about in advance." />
        <Card icon={<Navigation />} title="No condition-aware routing" text="Routes rarely weigh street conditions against detour length." />
        <Card icon={<Layers />} title="Fragmented reports" text="Problems get reported in scattered places and never reach other walkers." />
      </div>
    </Section>
  );
}

export function Solution() {
  return (
    <Section id="solution" eyebrow="Our solution" title="Three pillars, one clearer picture of the walk home.">
      <div className="grid gap-4 md:grid-cols-3">
        <Card icon={<Map />} title="Condition-aware navigation" text="Walking routes are scored on recorded lighting, verified hazards, and infrastructure, with the reasoning shown." />
        <Card icon={<Users />} title="Community reporting" text="People report broken lights and damaged paths. Reports stay unverified until others confirm them." />
        <Card icon={<ScanSearch />} title="AI-assisted classification" text="A vision model suggests a category for uploaded photos. You can correct it, and it never decides alone." />
      </div>
    </Section>
  );
}

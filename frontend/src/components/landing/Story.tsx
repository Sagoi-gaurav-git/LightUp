import { Lightbulb, Footprints, Navigation, Layers, Map, Users, ScanSearch } from 'lucide-react';
import Section from '../Section';
import RouteVisual from '../RouteVisual';
import type { ReactNode } from 'react';

const Row = ({ icon, title, text }: { icon: ReactNode; title: string; text: string }) => (
  <li data-sc-in data-sc-spotlight className="grid items-baseline gap-3 border-b hairline py-8 md:grid-cols-12 md:gap-8 md:py-10">
    <span className="text-accent md:col-span-1">{icon}</span>
    <h3 className="font-display text-2xl font-bold tracking-tight md:col-span-5 md:text-3xl">{title}</h3>
    <p className="text-muted md:col-span-6 md:text-lg">{text}</p>
  </li>
);

export function Problem() {
  return (
    <Section eyebrow="The problem" title="Navigation apps measure distance. Walking needs more."
      intro="Most routing tools optimise for time and distance, and say little about the street itself.">
      <ul data-sc-stagger className="border-t hairline">
        <Row icon={<Lightbulb />} title="Limited lighting information" text="Whether a street is lit is rarely visible when you plan a walk." />
        <Row icon={<Footprints />} title="Uneven pedestrian infrastructure" text="Damaged or missing footpaths are hard to know about in advance." />
        <Row icon={<Navigation />} title="No condition-aware routing" text="Routes rarely weigh street conditions against detour length." />
        <Row icon={<Layers />} title="Fragmented reports" text="Problems get reported in scattered places and never reach other walkers." />
      </ul>
    </Section>
  );
}

// Pinned scroll act: the lit route draws itself as the reader scrolls; two beats of copy cross-fade.
export function RouteAct() {
  return (
    <section data-sc-act className="sc-act cine h-[260svh] border-t hairline">
      <div className="cine-glow opacity-60" />
      <div className="sc-stick">
        <div className="mx-auto grid h-full max-w-7xl items-center gap-10 px-5 md:grid-cols-2 md:gap-16 md:px-8">
          <div className="grid">
            <div data-sc-cue="0 0.5 0 0.08" style={{ gridArea: '1/1' }}>
              <h2 className="display display-md text-gold-soft" style={{ color: '#FFF2B0' }}>Shorter, with limited lighting data.</h2>
              <p className="mt-6 max-w-md text-lg text-white/70">The fastest route is the dotted line. A reported issue sits on it.</p>
            </div>
            <div data-sc-cue="0.45 1 0.1" style={{ gridArea: '1/1' }}>
              <h2 className="display display-md text-gold-soft" style={{ color: '#FFF2B0' }}>Longer, recorded as lit.</h2>
              <p className="mt-6 max-w-md text-lg text-white/70">LIGHTUP shows both and explains the trade-off, so you choose how to walk home.</p>
            </div>
          </div>
          <div data-sc-tilt="4"><RouteVisual scrub /></div>
        </div>
      </div>
    </section>
  );
}

export function Solution() {
  const Col = ({ icon, title, text }: { icon: ReactNode; title: string; text: string }) => (
    <li data-sc-in data-sc-spotlight className="p-8 md:p-10"><div className="mb-10 text-accent">{icon}</div>
      <h3 className="font-display text-2xl font-bold tracking-tight">{title}</h3><p className="mt-4 text-muted">{text}</p></li>
  );
  return (
    <Section id="solution" eyebrow="Our solution" title="Three pillars, one clearer picture of the walk home.">
      <ul data-sc-stagger className="grid divide-y hairline border hairline md:grid-cols-3 md:divide-x md:divide-y-0">
        <Col icon={<Map size={28} />} title="Condition-aware navigation" text="Walking routes are scored on recorded lighting, verified hazards, and infrastructure, with the reasoning shown." />
        <Col icon={<Users size={28} />} title="Community reporting" text="People report broken lights and damaged paths. Reports stay unverified until others confirm them." />
        <Col icon={<ScanSearch size={28} />} title="AI-assisted classification" text="A vision model suggests a category for uploaded photos. You can correct it, and it never decides alone." />
      </ul>
    </Section>
  );
}

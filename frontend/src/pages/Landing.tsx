import { useRef } from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Hero from '../components/landing/Hero';
import { Problem, RouteAct, Solution } from '../components/landing/Story';
import HowItWorks from '../components/landing/HowItWorks';
import { Demo, Technology, Community, Impact, FinalCTA } from '../components/landing/Details';
import Marquee from '../components/landing/Marquee';
import TickNav from '../components/TickNav';
import { useScrollcraft } from '../lib/scrollcraft';

// Page = ordered list of sections. Reorder or remove sections here.
export default function Landing() {
  const root = useRef<HTMLDivElement>(null);
  useScrollcraft(root);
  return (
    <div ref={root}>
      <Navbar />
      <main>
        <Hero /><Marquee /><Problem /><RouteAct /><Solution /><HowItWorks />
        <Demo /><Technology /><Community /><Impact /><FinalCTA />
      </main>
      <TickNav />
      <Footer />
    </div>
  );
}

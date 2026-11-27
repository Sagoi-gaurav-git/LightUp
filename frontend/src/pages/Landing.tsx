import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Hero from '../components/landing/Hero';
import { Problem, Solution } from '../components/landing/Story';
import HowItWorks from '../components/landing/HowItWorks';
import { Demo, Technology, Community, Impact, FinalCTA } from '../components/landing/Details';

// Page = ordered list of sections. Reorder or remove sections here.
export default function Landing() {
  return (
    <>
      <Navbar />
      <main>
        <Hero /><Problem /><Solution /><HowItWorks />
        <Demo /><Technology /><Community /><Impact /><FinalCTA />
      </main>
      <Footer />
    </>
  );
}

import { Link } from 'react-router-dom';
import Button from '../Button';

// Composition: a cone of street-light falls over the hero; one confident headline band sits low with a ring CTA overlapping it.
export default function Hero() {
  return (
    <header className="cine grain min-h-[100svh]">
      <div className="cine-glow" />
      <div className="cone" />
      <div data-sc-parallax="0.1" className="arc -left-[18vw] top-[6vh] h-[105vw] w-[105vw] max-h-[1100px] max-w-[1100px]" />
      <div data-sc-parallax="0.22" className="arc -right-[22vw] top-[22vh] h-[85vw] w-[85vw] max-h-[900px] max-w-[900px]" />
      <div data-sc-parallax="0.32" className="arc -right-[6vw] top-[48vh] h-[60vw] w-[60vw] max-h-[700px] max-w-[700px]" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-7xl flex-col justify-end px-5 pb-16 pt-[40svh] md:px-8 md:pb-20 md:pt-32">
        <p data-sc-in className="meta mb-4 text-gold/90">001 &nbsp;/&nbsp; The Safer Way Home</p>
        <h1 data-sc-kinetic className="display display-lg max-w-[18ch] md:max-w-[19ch]" style={{ color: '#FFF2B0' }}>The Shortest Route Isn’t Always the Best Route.</h1>
        <div className="mt-6 flex items-center gap-4 text-[13px] uppercase tracking-[0.12em] text-white/70" data-sc-in style={{ ['--i' as string]: 2 }}>
          <span>For every walk home</span><span className="h-px w-24 bg-gold/60 md:w-48" />
        </div>
        <div className="mt-8 grid items-end gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <p data-sc-in style={{ ['--i' as string]: 3 }} className="max-w-lg text-base leading-relaxed text-white/70 md:text-lg">Explore a smarter way to navigate your city. LIGHTUP helps pedestrians compare walking routes using streetlight information, infrastructure conditions, and community-powered observations.</p>
            <div data-sc-in style={{ ['--i' as string]: 4 }} className="mt-7 flex flex-wrap gap-3 md:hidden">
              <Button to="/app">Explore LIGHTUP</Button><Button to="#how-it-works" variant="ghost">Discover How It Works</Button>
            </div>
            <a data-sc-in style={{ ['--i' as string]: 4 }} href="#how-it-works" className="mt-7 hidden items-center gap-3 text-sm font-semibold uppercase tracking-[0.12em] text-white/70 transition-colors hover:text-gold md:inline-flex"><span className="h-px w-16 bg-gold/60" />Discover How It Works</a>
          </div>
          <div className="hidden justify-end md:col-span-6 md:flex">
            <Link to="/app" data-sc-magnet="0.25" aria-label="Explore LIGHTUP"
              className="grid h-40 w-40 place-items-center rounded-full border border-gold/55 bg-black/20 text-center font-display text-2xl font-semibold uppercase leading-none text-gold-soft backdrop-blur-sm transition-all duration-700 ease-lux hover:bg-gold hover:text-black hover:shadow-[0_0_80px_-10px_rgba(255,202,69,.8)] lg:h-48 lg:w-48">
              <span>Explore<br /><span className="text-base font-normal opacity-70">LIGHTUP</span></span>
            </Link>
          </div>
        </div>
      </div>
      <span className="meta absolute bottom-5 left-5 z-10 text-white/50 md:left-8">© LightUp 2026</span>
      <span className="meta absolute bottom-5 right-5 z-10 text-white/50 md:right-8">Map data © OpenStreetMap</span>
    </header>
  );
}

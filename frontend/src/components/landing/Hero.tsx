import Button from '../Button';
import RouteVisual from '../RouteVisual';

export default function Hero() {
  return (
    <div className="dr-grid dr-glow">
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
      <div>
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-accent">The Safer Way Home</p>
        <h1 className="text-4xl font-extrabold leading-tight tracking-tight md:text-5xl">The Shortest Route Isn’t Always the Best Route.</h1>
        <p className="mt-5 max-w-lg text-lg text-muted">Explore a smarter way to navigate your city. LIGHTUP helps pedestrians compare walking routes using streetlight information, infrastructure conditions, and community-powered observations.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button to="/app">Explore LIGHTUP</Button>
          <Button to="#how-it-works" variant="ghost">Discover How It Works</Button>
        </div>
      </div>
      <RouteVisual />
    </section>
    </div>
  );
}

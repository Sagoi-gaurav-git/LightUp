import Logo from './Logo';
import { SITE } from '../config/site';

const links = [
  ['About', '#about'], ['Features', '#solution'], ['Technology', '#technology'],
  ['Contact', SITE.contact], ['GitHub', SITE.github], ['Privacy policy', '#'], ['Terms of use', '#'],
];

export default function Footer() {
  return (
    <footer id="about" className="border-t hairline">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 text-sm text-muted md:grid-cols-12 md:px-8">
        <Logo size={96} className="md:col-span-3" />
        <div className="md:col-span-9">
          <div className="flex flex-wrap gap-x-8 gap-y-3 text-[13px] font-semibold uppercase tracking-[0.1em]">
            {links.map(([label, href]) => <a key={label} href={href} className="transition-colors hover:text-accent">{label}</a>)}
          </div>
          <p className="mt-8 max-w-2xl leading-relaxed">LIGHTUP is a student buildathon prototype. Route scores describe estimated recorded conditions, not personal safety. Map data © OpenStreetMap contributors.</p>
        </div>
      </div>
    </footer>
  );
}

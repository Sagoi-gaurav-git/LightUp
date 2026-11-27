import Logo from './Logo';
import { SITE } from '../config/site';

const links = [
  ['About', '#about'], ['Features', '#solution'], ['Technology', '#technology'],
  ['Contact', SITE.contact], ['GitHub', SITE.github], ['Privacy policy', '#'], ['Terms of use', '#'],
];

export default function Footer() {
  return (
    <footer id="about" className="border-t border-ink/10">
      <div className="mx-auto max-w-6xl px-5 py-10 text-sm text-muted">
        <Logo size={24} className="mb-5 text-ink" />
        <div className="flex flex-wrap gap-x-7 gap-y-2">
          {links.map(([label, href]) => <a key={label} href={href} className="hover:text-ink">{label}</a>)}
        </div>
        <p className="mt-6 max-w-2xl">LIGHTUP is a student buildathon prototype. Route scores describe estimated recorded conditions, not personal safety. Map data © OpenStreetMap contributors.</p>
      </div>
    </footer>
  );
}

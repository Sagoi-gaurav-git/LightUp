// LIGHTUP logo: a walking route that ends in a glowing node (the "light up").
// Uses currentColor for the wordmark so it works on light AND dark backgrounds.
export function LogoMark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path d="M6 26C6 16 14 22 17 15.5C18.5 12.3 19.5 11.5 21 10" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="6" cy="26" r="2.6" fill="currentColor" />
      <circle cx="22.5" cy="9" r="8" fill="#818CF8" opacity=".22" />
      <circle cx="22.5" cy="9" r="4.2" fill="#818CF8" />
    </svg>
  );
}

type Props = { size?: number; wordmark?: boolean; className?: string };
export default function Logo({ size = 28, wordmark = true, className = '' }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      {wordmark && <span className="font-extrabold leading-none tracking-[0.16em]" style={{ fontSize: size * 0.62 }}>LIGHT<span className="text-accent">UP</span></span>}
    </span>
  );
}

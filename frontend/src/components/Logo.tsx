// LightUp logo: badge mark (PNG, transparent) + "LightUp" wordmark.
export function LogoMark({ size = 28, className = '' }: { size?: number; className?: string }) {
  return <img src="/logo-mark.png" width={size} height={size} alt="" className={className} />;
}

type Props = { size?: number; wordmark?: boolean; className?: string };
export default function Logo({ size = 28, wordmark = true, className = '' }: Props) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={size} />
      {wordmark && (
        <span className="font-extrabold italic leading-none tracking-tight" style={{ fontSize: size * 0.7 }}>
          <span className="text-brand">Light</span>Up
        </span>
      )}
    </span>
  );
}

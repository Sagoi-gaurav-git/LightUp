// Official LightUp logo (transparent PNG, original proportions). `size` is the rendered height in px.
type Props = { size?: number; wordmark?: boolean; className?: string };
export default function Logo({ size = 56, className = '' }: Props) {
  return (
    <img src="/logo.png" alt="LightUp, Illuminate Women's Safety" height={size} width={Math.round(size * 0.92)}
      style={{ height: size, width: 'auto' }} className={`select-none object-contain ${className}`} draggable={false} />
  );
}

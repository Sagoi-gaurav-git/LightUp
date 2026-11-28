import type { RoutesResponse } from '../types/route';

const Dot = ({ c, ring }: { c: string; ring?: boolean }) => <i className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={ring ? { background: c, boxShadow: '0 0 0 2px #fff' } : { background: c }} />;

// Explains the map layers and lets people hide the street-light markers.
export default function LightingLegend({ data, show, onToggle }: { data: RoutesResponse; show: boolean; onToggle: (v: boolean) => void }) {
  const lamps = data.lamps ?? [], hazards = data.hazards ?? [];
  const out = lamps.filter(l => l.state === 'out').length, dim = lamps.filter(l => l.state === 'dim').length;
  return (
    <div className="space-y-2 rounded-xl border hairline bg-surface/50 p-3 text-xs">
      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 font-semibold">
          <input type="checkbox" checked={show} onChange={e => onToggle(e.target.checked)} className="h-3.5 w-3.5 accent-[#FFD21F]" />Street lights &amp; hazards
        </label>
        {data.dataSimulated && <span className="rounded-full bg-warn/15 px-2 py-0.5 text-[10px] font-semibold text-warn">Simulated data</span>}
      </div>
      <p className="text-muted">Route line: <Dot c="#FFD21F" />lit <Dot c="#FF9A3D" />limited <Dot c="#E5484D" />unlit or failed <Dot c="#9CA3AF" />unknown</p>
      {lamps.length > 0 && <p className="text-muted">{lamps.length} lamps nearby ({dim} dim, {out} out). Zoom in to see them. {hazards.length > 0 && <><Dot c="#E5484D" ring />{hazards.length} reported hazard{hazards.length > 1 ? 's' : ''}.</>}</p>}
    </div>
  );
}

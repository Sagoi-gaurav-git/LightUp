import type { Assessment, Infrastructure, Lighting, RoutesResponse } from '../types/route';

type Props = { data: RoutesResponse; selectedId: string | null; onSelect: (id: string) => void };

const km = (m: number) => (m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`);
const mins = (s: number) => `${Math.max(1, Math.round(s / 60))} min`;
const percent = (n: number) => `${Math.round(n * 100)}%`;

const lightingLabels: Record<Lighting, string> = {
  lit: 'Recorded lit', limited: 'Limited lighting', unlit: 'Recorded unlit',
  failure: 'Lighting problem', unknown: 'Unknown',
};
const lightingColors: Record<Lighting, string> = {
  lit: 'bg-accent', limited: 'bg-warn', unlit: 'bg-hazard', failure: 'bg-hazard', unknown: 'bg-ink/20',
};

function AssessmentDetails({ assessment }: { assessment: Assessment }) {
  const statuses: Lighting[] = ['lit', 'limited', 'unlit', 'failure', 'unknown'];
  return (
    <div className="mt-3 border-t border-ink/10 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-muted">Estimated route conditions</p>
          <p className="text-2xl font-bold tabular-nums">{assessment.score}<span className="ml-1 text-xs font-medium text-muted">/100</span></p>
        </div>
        <span className={`rounded-full px-2 py-1 text-[10px] font-semibold uppercase ${assessment.confidence === 'high' ? 'bg-good/15 text-good' : assessment.confidence === 'medium' ? 'bg-warn/15 text-warn' : 'bg-ink/10 text-muted'}`}>
          {assessment.confidence} data confidence
        </span>
      </div>
      <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-ink/10" aria-label="Lighting information along route">
        {statuses.map(status => assessment.shares[status] > 0 && (
          <div key={status} className={lightingColors[status]} style={{ width: percent(assessment.shares[status]) }} title={`${lightingLabels[status]}: ${percent(assessment.shares[status])}`} />
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1">
        {statuses.map(status => (
          <div key={status} className="flex items-center justify-between gap-2 text-[10px] text-muted">
            <span className="flex min-w-0 items-center gap-1.5"><span className={`h-2 w-2 shrink-0 rounded-full ${lightingColors[status]}`} />{lightingLabels[status]}</span>
            <span className="shrink-0 font-medium tabular-nums text-ink">{percent(assessment.shares[status])}</span>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-muted">Lighting data coverage: {percent(assessment.coverage)}. Confidence reflects lighting data coverage, not personal safety.</p>
      <div className="mt-3 rounded-lg bg-ink/5 p-2"><div className="flex items-center justify-between text-[10px]"><strong>Pedestrian infrastructure data</strong><span className="text-muted">{percent(assessment.infrastructureCoverage)} mapped</span></div><div className="mt-1 flex h-1.5 overflow-hidden rounded bg-ink/10">{(['present','limited','unknown'] as Infrastructure[]).map(status => assessment.infrastructureShares[status] > 0 && <div key={status} className={status === 'present' ? 'bg-good' : status === 'limited' ? 'bg-warn' : 'bg-ink/20'} style={{ width: percent(assessment.infrastructureShares[status]) }} />)}</div><p className="mt-1 text-[10px] text-muted">Mapped infrastructure is based on OSM footway/sidewalk tags; missing data is unknown.</p></div>
      {assessment.reasons.length > 0 && (
        <ul className="mt-2 space-y-1 text-[10px] leading-relaxed text-muted">
          {assessment.reasons.slice(0, 4).map((reason, index) => <li key={index}>• {reason}</li>)}
        </ul>
      )}
    </div>
  );
}

export default function RouteList({ data, selectedId, onSelect }: Props) {
  const fastestId = data.recommendation?.fastestId ?? data.routes.reduce((a, b) => b.durationSeconds < a.durationSeconds ? b : a).id;
  const longest = Math.max(...data.routes.map(r => r.durationSeconds), 1);
  return (
    <div className="space-y-2">
      {data.notice && <p className={`rounded-md px-2 py-1.5 text-xs ${data.isSynthetic ? 'bg-warn/10 text-warn' : 'bg-ink/5 text-muted'}`}>{data.notice}</p>}
      {data.routes.map((route, index) => {
        const selected = route.id === selectedId;
        const isConditionPick = route.id === data.recommendation?.conditionId && route.id !== fastestId;
        return (
          <button key={route.id} onClick={() => onSelect(route.id)} aria-pressed={selected}
            className={`w-full rounded-xl border p-3.5 text-left transition-all duration-500 ease-lux ${selected ? 'border-accent bg-accent/10 shadow-[0_0_28px_-10px_rgb(var(--glow)/.6)]' : 'hairline hover:border-accent/50 hover:bg-accent/5'}`}>
            <div className="flex items-baseline justify-between gap-2">
              <span className="font-display font-bold tracking-tight">Route {index + 1}
                {route.id === fastestId && data.routes.length > 1 && <span className="ml-2 rounded bg-good/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-good">Fastest</span>}
                {isConditionPick && <span className="ml-2 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">Best recorded conditions</span>}
              </span>
              <span className="font-display text-xl font-bold">{mins(route.durationSeconds)}</span>
            </div>
            <div className="mt-1 text-xs text-muted">{km(route.distanceMeters)} · walking</div>
            <div className="mt-2 h-1 rounded bg-ink/10"><div className="h-1 rounded bg-accent" style={{ width: `${(route.durationSeconds / longest) * 100}%` }} /></div>
            {route.assessment && <AssessmentDetails assessment={route.assessment} />}
            {!route.assessment && <p className="mt-2 text-[10px] text-muted">No condition assessment is available for this route.</p>}
          </button>
        );
      })}
      {data.recommendation?.tradeoff && <p className="rounded-md bg-accent/5 p-2 text-[11px] leading-relaxed text-muted">{data.recommendation.tradeoff}</p>}
      <p className="text-[10px] leading-relaxed text-muted">This score summarises available route-condition data. It is not a safety rating or guarantee. Unknown lighting is not treated as unlit.</p>
    </div>
  );
}

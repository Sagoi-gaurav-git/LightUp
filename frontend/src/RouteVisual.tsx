// Hand-drawn SVG illustration. It is NOT real map data and is labelled as such.
export default function RouteVisual() {
  const streets = [40, 110, 180, 250, 320];
  return (
    <figure>
      <svg viewBox="0 0 400 360" className="w-full rounded-xl border border-ink/10 bg-surface" role="img"
        aria-label="Illustration of two walking routes between a start and a destination with different recorded lighting conditions">
        {streets.map(y => <line key={'h' + y} x1="0" x2="400" y1={y} y2={y} stroke="#262626" strokeWidth="6" />)}
        {[60, 140, 220, 300, 370].map(x => <line key={'v' + x} y1="0" y2="360" x1={x} x2={x} stroke="#262626" strokeWidth="6" />)}
        {/* Fastest route: shorter, partly unknown lighting */}
        <path d="M60 320 L60 180 L220 180 L220 40" fill="none" stroke="#F97316" strokeWidth="5" strokeDasharray="2 9" strokeLinecap="round" />
        {/* Condition-prioritised route: longer, recorded as lit */}
        <path className="dr-draw" d="M60 320 L140 320 L140 110 L300 110 L300 40 L220 40" fill="none" stroke="#34D399" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Reported hazard on the fastest route */}
        <circle cx="140" cy="180" r="9" fill="#F87171" /><text x="140" y="184" textAnchor="middle" fontSize="11" fontWeight="700" fill="#0B1220">!</text>
        <circle cx="60" cy="320" r="9" fill="#F8FAFC" /><circle cx="220" cy="40" r="16" fill="#FACC15" opacity=".25" /><circle cx="220" cy="40" r="9" fill="#FACC15" />
        <g fontSize="11" fill="#94A3B8">
          <text x="76" y="346">Start</text><text x="236" y="32">Destination</text>
        </g>
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-good" />Recorded as lit</span>
        <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-warn" />Shorter, limited data</span>
        <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-hazard" />Reported issue</span>
        <span className="w-full">Illustration only, not real map data.</span>
      </figcaption>
    </figure>
  );
}

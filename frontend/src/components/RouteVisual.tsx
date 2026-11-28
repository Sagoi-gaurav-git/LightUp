// Hand-drawn SVG illustration. It is NOT real map data and is labelled as such.
// `scrub` lets a parent scroll act (--p) draw the lit route instead of the timed animation.
export default function RouteVisual({ scrub = false }: { scrub?: boolean }) {
  const streets = [40, 110, 180, 250, 320];
  return (
    <figure>
      <svg viewBox="0 0 400 360" className="w-full rounded-sm border hairline bg-[#0b0b0b]" role="img"
        aria-label="Illustration of two walking routes between a start and a destination with different recorded lighting conditions">
        <defs><radialGradient id="rv-glow" cx="55%" cy="12%" r="70%"><stop offset="0" stopColor="#FFCA45" stopOpacity=".22" /><stop offset="1" stopColor="#FFCA45" stopOpacity="0" /></radialGradient></defs>
        <rect width="400" height="360" fill="url(#rv-glow)" />
        {streets.map(y => <line key={'h' + y} x1="0" x2="400" y1={y} y2={y} stroke="#1c1c1c" strokeWidth="6" />)}
        {[60, 140, 220, 300, 370].map(x => <line key={'v' + x} y1="0" y2="360" x1={x} x2={x} stroke="#1c1c1c" strokeWidth="6" />)}
        {/* Fastest route: shorter, partly unknown lighting */}
        <path d="M60 320 L60 180 L220 180 L220 40" fill="none" stroke="#FF8A3D" strokeWidth="5" strokeDasharray="2 9" strokeLinecap="round" />
        {/* Condition-prioritised route: longer, recorded as lit */}
        <path className={scrub ? 'sc-draw' : 'dr-draw'} d="M60 320 L140 320 L140 110 L300 110 L300 40 L220 40" fill="none" stroke="#FFD21F" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" style={{ filter: 'drop-shadow(0 0 6px rgba(255,202,69,.8))' }} />
        {/* Reported hazard on the fastest route */}
        <circle cx="140" cy="180" r="9" fill="#FF6363" /><text x="140" y="184" textAnchor="middle" fontSize="11" fontWeight="700" fill="#080808">!</text>
        <circle cx="60" cy="320" r="9" fill="#fff" /><circle cx="220" cy="40" r="16" fill="#FFD21F" opacity=".25" /><circle cx="220" cy="40" r="9" fill="#FFD21F" />
        <g fontSize="11" fill="#A8A8A8"><text x="76" y="346">Start</text><text x="236" y="32">Destination</text></g>
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-gold" />Recorded as lit</span>
        <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#FF8A3D]" />Shorter, limited data</span>
        <span><i className="mr-1.5 inline-block h-2 w-2 rounded-full bg-[#FF6363]" />Reported issue</span>
        <span className="w-full">Illustration only, not real map data.</span>
      </figcaption>
    </figure>
  );
}

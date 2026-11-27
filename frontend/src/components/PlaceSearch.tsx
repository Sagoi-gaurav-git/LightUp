import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';
import { searchPlaces } from '../services/geocode';
import type { Place } from '../types/geo';

type Props = { placeholder: string; value: Place | null; onSelect: (p: Place) => void };

// Text box with debounced suggestions. Shows the chosen place's label when set.
export default function PlaceSearch({ placeholder, value, onSelect }: Props) {
  const [text, setText] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (value) { setText(value.label); setResults([]); } }, [value]);

  useEffect(() => {
    if (!text || text === value?.label) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setBusy(true);
      searchPlaces(text, ctrl.signal)
        .then(r => { setResults(r); setError(r.length || text.length < 3 ? null : 'No places found. Try another name, or tap the map.'); setBusy(false); })
        .catch(e => { if (e.name !== 'AbortError') { setError(e.message); setBusy(false); } });
    }, 400); // wait for the user to stop typing
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [text, value]);

  return (
    <div className="relative">
      <input value={text} onChange={e => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder}
        className="w-full rounded-lg border border-ink/10 bg-bg px-3 py-2.5 text-sm placeholder:text-muted focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent" />
      {busy && <span className="absolute right-3 top-3 h-4 w-4 animate-spin rounded-full border-2 border-accent border-t-transparent" />}
      {error && <p className="mt-1 text-xs text-warn">{error}</p>}
      {results.length > 0 && (
        <ul className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-ink/10 bg-surface text-sm shadow-xl">
          {results.map((r, i) => (
            <li key={i}><button className="flex w-full items-start gap-2 px-3 py-2 text-left hover:bg-ink/5"
              onClick={() => { onSelect(r); setResults([]); }}><MapPin size={14} className="mt-0.5 shrink-0 text-accent" /><span>{r.label}</span></button></li>
          ))}
        </ul>
      )}
    </div>
  );
}

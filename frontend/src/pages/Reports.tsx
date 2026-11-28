import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Camera, MapPin, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

type Report = { id: string; category: string; description: string; latitude: number; longitude: number; status: 'pending' | 'approved' | 'rejected'; created_at: string };
const categories = [
  ['streetlight_out', 'Streetlight not working'],
  ['poor_lighting', 'Poorly lit area'],
  ['blocked_path', 'Blocked pedestrian path'],
  ['other', 'Other issue'],
];

export default function Reports() {
  const { user, loading } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [category, setCategory] = useState('streetlight_out');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [photo, setPhoto] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const useCurrentLocation = () => {
    if (!navigator.geolocation) { setMessage('Location is not supported by this browser.'); return; }
    navigator.geolocation.getCurrentPosition(
      position => { setLatitude(position.coords.latitude.toFixed(6)); setLongitude(position.coords.longitude.toFixed(6)); setMessage('Current coordinates filled in.'); },
      () => setMessage('Could not get your location. Enter coordinates manually.'),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  async function loadReports() {
    if (!supabase || !user) return;
    const { data, error } = await supabase.from('reports').select('id,category,description,latitude,longitude,status,created_at').eq('user_id', user.id).order('created_at', { ascending: false });
    if (error) setMessage(error.message); else setReports((data ?? []) as Report[]);
  }
  useEffect(() => { void loadReports(); }, [user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase || !user) return;
    const lat = Number(latitude), lng = Number(longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
      setMessage('Enter valid latitude (-90 to 90) and longitude (-180 to 180).'); return;
    }
    if (photo && (!['image/jpeg', 'image/png', 'image/webp'].includes(photo.type) || photo.size > 5 * 1024 * 1024)) {
      setMessage('Choose a JPG, PNG or WEBP image up to 5 MB.'); return;
    }
    setBusy(true); setMessage('');
    let imagePath: string | null = null;
    try {
      if (photo) {
        const ext = photo.type === 'image/png' ? 'png' : photo.type === 'image/webp' ? 'webp' : 'jpg';
        imagePath = `${user.id}/${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage.from('report-images').upload(imagePath, photo, { contentType: photo.type, upsert: false });
        if (uploadError) throw uploadError;
      }
      const { data: created, error } = await supabase.from('reports').insert({
  user_id: user.id,
  category,
  description: description.trim(),
  latitude: lat,
  longitude: lng,
  image_path: imagePath
}).select('id').single();
      if (error) throw error;
      setDescription(''); setLatitude(''); setLongitude(''); setPhoto(null);
     setMessage(
  'Report submitted successfully! It will not affect route results unless approved. AI analysis is running in the background.'
);

if (imagePath && created?.id) {
  void (async () => {
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const token = sessionData.session?.access_token;

      if (!token) return;

      const apiBase =
        import.meta.env.VITE_API_BASE_URL?.trim() ||
        'http://localhost:4000/api/v1';

      const response = await fetch(
        `${apiBase}/reports/${created.id}/analyze`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (!response.ok) {
        console.warn('Background AI analysis failed:', response.status);
      } else {
        console.log('AI analysis completed successfully.');
      }
    } catch (error) {
      console.warn('Background AI analysis error:', error);
    }
  })();
}
    } finally { setBusy(false); }
  }

  if (loading) return <main className="min-h-screen bg-bg p-8 text-ink">Loading account…</main>;
  if (!user) return <main className="min-h-screen bg-bg p-6 text-ink"><div className="mx-auto max-w-lg panel rounded-2xl p-7"><Logo size={64}/><h1 className="mt-6 font-display text-3xl font-extrabold tracking-tight">Community reports</h1><p className="mt-2 text-muted">Sign in to submit and track lighting reports.</p><Link className="mt-5 inline-block rounded-full bg-accent px-6 py-3 font-semibold text-onaccent" to="/auth">Sign in / Create account</Link></div></main>;

  return <main className="relative min-h-screen overflow-hidden bg-bg px-4 py-8 text-ink"><div className="cine-glow opacity-40" aria-hidden="true" /><div className="relative mx-auto max-w-3xl">
    <div className="flex items-center justify-between"><Link to="/app" className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent"><ArrowLeft size={15}/> Back to map</Link><Logo size={64}/></div>
    <h1 className="mt-8 font-display text-5xl font-extrabold uppercase leading-[0.95] tracking-[-0.03em] md:text-6xl">Community reports</h1><p className="mt-2 text-sm text-muted">Share a lighting or pedestrian-path issue. Reports are reviewed before being used by LightUp.</p>
    <form onSubmit={submit} className="mt-6 space-y-4 panel rounded-2xl p-5 sm:p-8">
      <h2 className="font-display text-2xl font-bold tracking-tight">Submit a report</h2>
      <label className="block text-sm">Issue type<select value={category} onChange={e=>setCategory(e.target.value)} className="mt-1 w-full rounded-xl border hairline bg-surface/60 px-3.5 py-3">{categories.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <label className="block text-sm">Description<textarea value={description} onChange={e=>setDescription(e.target.value)} maxLength={1000} rows={3} className="mt-1 w-full rounded-xl border hairline bg-surface/60 px-3.5 py-3" placeholder="Describe what you observed (max 1000 characters)."/></label>
      <div className="flex items-center justify-between gap-3"><span className="text-sm font-medium">Incident location</span><button type="button" onClick={useCurrentLocation} className="inline-flex items-center gap-1 text-xs font-semibold text-accent"><MapPin size={13}/> Use current location</button></div>
      <div className="grid gap-3 sm:grid-cols-2"><label className="block text-sm">Latitude<input required type="number" step="any" min="-90" max="90" value={latitude} onChange={e=>setLatitude(e.target.value)} className="mt-1 w-full rounded-xl border hairline bg-surface/60 px-3.5 py-3" placeholder="e.g. 30.3165"/></label><label className="block text-sm">Longitude<input required type="number" step="any" min="-180" max="180" value={longitude} onChange={e=>setLongitude(e.target.value)} className="mt-1 w-full rounded-xl border hairline bg-surface/60 px-3.5 py-3" placeholder="e.g. 78.0322"/></label></div>
      <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-accent/40 bg-accent/5 p-4 text-sm transition-colors hover:border-accent hover:bg-accent/10"><Camera size={18}/><span className="flex-1">{photo ? photo.name : 'Add optional photo (JPG, PNG, WEBP; max 5 MB)'}</span><input type="file" accept="image/jpeg,image/png,image/webp" className="max-w-[145px] text-xs" onChange={e=>setPhoto(e.target.files?.[0] ?? null)}/></label>
      {message && <p role="status" className="rounded-xl border hairline bg-accent/5 p-3 text-sm text-ink/80">{message}</p>}
      <button disabled={busy} className="rounded-full bg-accent px-7 py-3 font-semibold text-onaccent transition-all duration-500 hover:shadow-[0_0_32px_-4px_rgb(var(--glow)/.7)] disabled:opacity-50">{busy ? 'Submitting…' : 'Submit for review'}</button>
      <p className="text-xs text-muted">Only approved reports may be considered by route scoring. Do not include faces, personal details or anything unrelated to the reported location.</p>
    </form>
    <section className="mt-12"><h2 className="font-display text-2xl font-bold tracking-tight">Your submissions</h2>{reports.length===0?<p className="mt-3 text-sm text-muted">No reports yet. Your first report will appear here once submitted.</p>:<div className="mt-3 space-y-3">{reports.map(r=><article key={r.id} className="rounded-xl border hairline bg-surface p-4"><div className="flex items-center justify-between gap-3"><strong className="text-sm">{categories.find(([v])=>v===r.category)?.[1] ?? r.category}</strong><span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${r.status === 'approved' ? 'bg-good/15 text-good' : r.status === 'rejected' ? 'bg-hazard/15 text-hazard' : 'bg-accent/15 text-accent'}`}>{r.status}</span></div><p className="mt-2 text-sm text-muted">{r.description || 'No description'} · {r.latitude.toFixed(5)}, {r.longitude.toFixed(5)}</p><p className="mt-2 text-xs text-muted">{new Date(r.created_at).toLocaleString()}</p></article>)}</div>}</section>
  </div></main>;
}

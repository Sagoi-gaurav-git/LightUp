
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Logo from '../components/Logo';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

type AdminReport = {
  id: string;
  user_id: string;
  category: string;
  description: string;
  latitude: number;
  longitude: number;
  image_path: string | null;
  status: string;
  created_at: string;
  ai_analysis?: {
    relevant?: boolean;
    observed_issue?: string;
    visible_evidence?: string;
    confidence?: string;
    limitations?: string;
    human_review_required?: boolean;
  } | null;
  imageUrl?: string | null;
};

export default function Admin() {
  const { user, loading } = useAuth();

  const [authorized, setAuthorized] = useState(false);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [message, setMessage] = useState('');
  const [busyId, setBusyId] = useState('');

  async function refresh() {
    const client = supabase;

    if (!client || !user) return;

    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profileError || profile?.role !== 'admin') {
      setAuthorized(false);
      setMessage('Admin access is required.');
      return;
    }

    setAuthorized(true);

    const { data, error } = await client
      .from('reports')
      .select(
        'id,user_id,category,description,latitude,longitude,image_path,status,created_at,ai_analysis'
      )
      .eq('status', 'pending')
      .order('created_at', { ascending: true });

    if (error) {
      setMessage(error.message);
      return;
    }

    const rows = (data ?? []) as AdminReport[];

    const withImages = await Promise.all(
      rows.map(async (row) => {
        if (!row.image_path) return row;

        const { data: signed } = await client.storage
          .from('report-images')
          .createSignedUrl(row.image_path, 300);

        return {
          ...row,
          imageUrl: signed?.signedUrl ?? null,
        };
      })
    );

    setReports(withImages);
  }

  useEffect(() => {
    void refresh();
  }, [user]);

  async function moderate(
    report: AdminReport,
    status: 'approved' | 'rejected'
  ) {
    const client = supabase;

    if (!client || !user) return;

    setBusyId(report.id);
    setMessage('');

    const { error } = await client
      .from('reports')
      .update({
        status,
        verified_by: user.id,
        verified_at: new Date().toISOString(),
      })
      .eq('id', report.id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(`Report ${status}.`);
      await refresh();
    }

    setBusyId('');
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-bg p-8 text-ink">
        Loading…
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-bg p-8 text-ink">
        <Link to="/auth">Sign in first</Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-bg px-4 py-8 text-ink">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center justify-between">
          <Link
            to="/app"
            className="inline-flex items-center gap-2 text-sm text-muted"
          >
            <ArrowLeft size={15} /> Map
          </Link>
          <Logo size={64} />
        </div>

        <h1 className="mt-8 flex items-center gap-2 text-3xl font-bold">
          <ShieldCheck /> Admin review
        </h1>

        <p className="mt-2 text-sm text-muted">
          Review community submissions. Only approve reports you can reasonably
          verify.
        </p>

        {message && (
          <p
            role="status"
            className="mt-4 rounded-xl bg-ink/5 p-3 text-sm"
          >
            {message}
          </p>
        )}

        {!authorized ? (
          <p className="mt-6 text-sm text-muted">
            {message || 'Checking administrator permissions…'}
          </p>
        ) : reports.length === 0 ? (
          <p className="mt-6 rounded-xl bg-surface p-5 text-sm text-muted">
            No pending reports.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {reports.map((r) => (
              <article
                key={r.id}
                className="rounded-2xl border hairline bg-surface p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <strong className="capitalize">
                      {r.category.replace(/_/g, ' ')}
                    </strong>

                    <p className="mt-2 text-sm text-muted">
                      {r.description || 'No description'}
                    </p>

                    <p className="mt-2 text-xs text-muted">
                      {r.latitude.toFixed(5)}, {r.longitude.toFixed(5)} · User{' '}
                      {r.user_id.slice(0, 8)} ·{' '}
                      {new Date(r.created_at).toLocaleString()}
                    </p>
                  </div>

                  <span className="rounded-full bg-warn/10 px-3 py-1 text-xs">
                    Pending
                  </span>
                </div>

                {r.imageUrl && (
                  <img
                    src={r.imageUrl}
                    alt="Community report evidence"
                    className="mt-3 max-h-64 rounded-xl object-contain"
                  />
                )}

                {r.ai_analysis && (
                  <div className="mt-3 rounded-xl border border-accent/20 bg-accent/5 p-3 text-sm">
                    <strong>
                      AI assistance · {r.ai_analysis.confidence ?? 'unknown'}{' '}
                      confidence
                    </strong>

                    <p className="mt-1">
                      {r.ai_analysis.visible_evidence ||
                        'No visible evidence summary.'}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Suggested category:{' '}
                      {r.ai_analysis.observed_issue || 'unclear'} ·{' '}
                      {r.ai_analysis.relevant
                        ? 'Image appears relevant'
                        : 'Relevance unclear'}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {r.ai_analysis.limitations ||
                        'AI can be wrong. Verify independently.'}{' '}
                      Human review is mandatory.
                    </p>
                  </div>
                )}

                <div className="mt-4 flex gap-2">
                  <button
                    disabled={busyId === r.id}
                    onClick={() => moderate(r, 'approved')}
                    className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-onaccent disabled:opacity-50"
                  >
                    Approve
                  </button>

                  <button
                    disabled={busyId === r.id}
                    onClick={() => moderate(r, 'rejected')}
                    className="rounded-lg border hairline px-4 py-2 text-sm font-semibold disabled:opacity-50"
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

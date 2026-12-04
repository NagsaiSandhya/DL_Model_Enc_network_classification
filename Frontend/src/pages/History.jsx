import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getAnalysis } from '../services/api.js';
import { useHistory } from '../hooks/useApi.js';
import { useToast } from '../components/Toast.jsx';
import { Skeleton, EmptyState } from '../components/ui.jsx';
import RecentTable from '../components/RecentTable.jsx';
import ResultCard from '../components/ResultCard.jsx';

export default function History() {
  const { data, error, loading } = useHistory();
  const [open, setOpen] = useState(null);
  const [openError, setOpenError] = useState('');
  const [params] = useSearchParams();
  const toast = useToast();

  // Deep link support: /history?view=<id> opens that result.
  useEffect(() => {
    const id = params.get('view');
    if (!id) return;
    getAnalysis(id)
      .then((res) => setOpen(res.analysis))
      .catch((e) => {
        setOpenError(e.message);
        toast(e.message, 'error');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  return (
    <div className="container">
      <div className="card">
        <h1>Analysis History</h1>
        {loading && <Skeleton lines={5} />}
        {error && (
          <div className="alert error" role="alert">
            {error}
          </div>
        )}
        {data && !data.persistent && (
          <div className="alert info">
            Persistent history is unavailable (database not configured). Results below are temporary and will be lost
            when the server restarts — but analysis still works.
          </div>
        )}
        {data && data.items.length === 0 && !loading && (
          <EmptyState
            title="No analyses yet"
            hint="Upload a capture on the Analyze Traffic page to get started."
          />
        )}
        {data && data.items.length > 0 && (
          <>
            <RecentTable
              items={data.items.map((a) => ({
                ...a,
                filename: a.filename,
              }))}
              showReports
            />
            <p className="muted" style={{ fontSize: 13 }}>
              Tip: click a column header to sort. Use the View link to reopen a result.
            </p>
          </>
        )}
        {openError && (
          <div className="alert error" role="alert">
            {openError}
          </div>
        )}
      </div>
      {open && (
        <div id="open-result">
          <ResultCard analysis={open} />
        </div>
      )}
    </div>
  );
}

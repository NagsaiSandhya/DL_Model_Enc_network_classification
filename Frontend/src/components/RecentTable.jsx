/* Sortable recent-predictions table shared by Dashboard and History.
   Columns: filename, activity, VPN badge, confidence bar. The model predicts
   VPN vs non-VPN ONLY, so the activity cell honestly shows "Not classified"
   (neutral chip + tooltip) instead of fabricating chat/streaming labels. */
import { Link } from 'react-router-dom';
import { reportUrl } from '../services/api.js';
import { formatDateTime } from '../utils/format.js';
import { useSort } from '../hooks/useSort.js';
import { Chip, ConfidenceBar } from './ui.jsx';

function confidenceOf(a) {
  if (!a.probabilities) return null;
  return Math.max(...Object.values(a.probabilities).map(Number));
}

function SortTh({ label, k, sort, children }) {
  const active = sort.key === k;
  return (
    <th className="sortable" aria-sort={active ? (sort.dir === 1 ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => sort.toggle(k)} aria-label={`Sort by ${label}`}>
        {children} {active ? (sort.dir === 1 ? '▲' : '▼') : <span aria-hidden="true" style={{ opacity: 0.35 }}>△</span>}
      </button>
    </th>
  );
}

export default function RecentTable({ items, showReports = false }) {
  const rows = (items || []).map((a) => ({ ...a, _conf: confidenceOf(a) ?? -1 }));
  const sort = useSort(rows, 'createdAt', -1);
  return (
    <div className="table-wrap">
      <table className="data">
        <caption className="muted" style={{ textAlign: 'left', paddingBottom: 8, fontSize: 14 }}>
          Predictions from this session. Activity is not classified by the current model.
        </caption>
        <thead>
          <tr>
            <SortTh label="filename" k="filename" sort={sort}>
              File
            </SortTh>
            <th scope="col">Activity</th>
            <SortTh label="prediction" k="predictedLabel" sort={sort}>
              VPN badge
            </SortTh>
            <SortTh label="confidence" k="_conf" sort={sort}>
              Confidence
            </SortTh>
            <SortTh label="date" k="createdAt" sort={sort}>
              Date
            </SortTh>
            {showReports && <th scope="col">Report</th>}
          </tr>
        </thead>
        <tbody>
          {sort.sorted.map((a) => (
            <tr key={a.id}>
              <td>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  {a.filename}
                </span>
              </td>
              <td>
                <span title="The current model predicts VPN vs non-VPN only; it does not identify application activity.">
                  <Chip tone="neutral">Not classified</Chip>
                </span>
              </td>
              <td>
                {a.predictedLabel === 'vpn' ? (
                  <Chip tone="vpn" icon="shield">VPN</Chip>
                ) : (
                  <Chip tone="nonvpn" icon="check">Non-VPN</Chip>
                )}
              </td>
              <td style={{ minWidth: 170 }}>
                {a._conf >= 0 ? (
                  <ConfidenceBar label={a.predictedLabel} value={a._conf} />
                ) : (
                  <span className="muted">Unavailable</span>
                )}
              </td>
              <td>{formatDateTime(a.createdAt)}</td>
              {showReports && (
                <td>
                  <Link to={`/history?view=${encodeURIComponent(a.id)}`}>View</Link>
                  {' · '}
                  <a href={reportUrl(a.id, 'json')}>JSON</a>
                  {' · '}
                  <a href={reportUrl(a.id, 'csv')}>CSV</a>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

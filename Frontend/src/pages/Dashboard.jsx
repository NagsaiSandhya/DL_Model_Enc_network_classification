import { Link, useNavigate } from 'react-router-dom';
import { useModelInfo, useHistory } from '../hooks/useApi.js';
import { setPendingFile } from '../services/pendingFile.js';
import { STATIC_TRAINING_STATS } from '../data/staticReference.js';
import { StatCard, Skeleton, EmptyState, Chip } from '../components/ui.jsx';
import { Donut, HBars, Sparkline } from '../components/charts.jsx';
import Dropzone, { isValidCapture } from '../components/Dropzone.jsx';
import RecentTable from '../components/RecentTable.jsx';
import { useToast } from '../components/Toast.jsx';

function sessionStats(items) {
  const packets = items.reduce((s, a) => s + (Number(a.packetCount) || 0), 0);
  const vpn = items.filter((a) => a.predictedLabel === 'vpn').length;
  return { count: items.length, packets, vpn, nonvpn: items.length - vpn };
}

export default function Dashboard() {
  const { data: model, error: modelError } = useModelInfo();
  const { data: history, loading: histLoading } = useHistory();
  const navigate = useNavigate();
  const toast = useToast();

  const items = (history && history.items) || [];
  const sess = sessionStats(items);
  const latest = items.find((a) => a.charts && !a.charts.unavailable && a.charts.packet_length_hist);
  const latestHist = latest && latest.charts.packet_length_hist;

  // Class split: real session predictions when present, else the clearly
  // labeled static training reference (see data/staticReference.js).
  const usingStaticSplit = sess.count === 0;
  const split = usingStaticSplit
    ? [
        { name: 'non-VPN windows', value: STATIC_TRAINING_STATS.nonvpnWindows },
        { name: 'VPN windows', value: STATIC_TRAINING_STATS.vpnWindows },
      ]
    : [
        { name: 'non-VPN predictions', value: sess.nonvpn },
        { name: 'VPN predictions', value: sess.vpn },
      ];

  const accuracy = model?.model?.verified_test_metrics?.accuracy;

  function quickUpload(f) {
    if (!f) return;
    if (!isValidCapture(f.name)) {
      toast('Please select a PCAP or PCAPNG file.', 'error');
      return;
    }
    setPendingFile(f);
    navigate('/analyze');
  }

  return (
    <div className="container">
      <div className="card">
        <h1>Encrypted Traffic Classification</h1>
        <p>
          Analyze network capture files using machine learning. Upload a PCAP file, view the predicted traffic
          category, and download a simple report.
        </p>
        <Link className="btn" to="/analyze">
          Analyze Traffic
        </Link>
      </div>

      <div className="stat-grid">
        <StatCard icon="dusty" label="Captures analyzed" value={histLoading ? '…' : sess.count} sub="This session (real)" />
        <StatCard
          icon="sage"
          label="Packets processed"
          value={histLoading ? '…' : sess.packets.toLocaleString()}
          sub={latestHist ? 'Sparkline: latest capture length mix' : 'Session total (real)'}
          spark={latestHist ? latestHist.counts : null}
        />
        <StatCard
          icon="terra"
          label="VPN / non-VPN split"
          value={usingStaticSplit ? `${STATIC_TRAINING_STATS.vpnWindows} / ${STATIC_TRAINING_STATS.nonvpnWindows}` : `${sess.vpn} / ${sess.nonvpn}`}
          sub={usingStaticSplit ? 'Training-data reference (static)' : 'Session predictions (real)'}
        />
        <StatCard
          icon="plum"
          label="Model test accuracy"
          value={modelError ? 'Unavailable' : accuracy != null ? `${(accuracy * 100).toFixed(1)}%` : '…'}
          sub="Verified, from model-info (real)"
        />
      </div>

      <div className="dash-row">
        <div className="card">
          <h2>Class distribution</h2>
          {histLoading ? (
            <Skeleton lines={4} />
          ) : (
            <>
              <Donut segments={split} label={usingStaticSplit ? 'Training window distribution' : 'Session prediction distribution'} />
              <p className="muted" style={{ fontSize: 13 }}>
                {usingStaticSplit
                  ? 'Training-data reference: 9,227 feature windows. Shown because no session analyses exist yet.'
                  : 'Based on your session predictions.'}{' '}
                <Sparkline points={split.map((s) => s.value)} label="Split sparkline" />
              </p>
            </>
          )}
        </div>
        <div className="card">
          <h2>Packet lengths{latest ? ` — ${latest.filename}` : ''}</h2>
          {histLoading ? (
            <Skeleton lines={5} />
          ) : latestHist ? (
            <>
              <HBars rows={latestHist.bins.map((b, i) => ({ name: b, value: latestHist.counts[i] }))} label="Packet-length histogram" />
              <p className="muted" style={{ fontSize: 13 }}>
                Real data from your latest analyzed capture (mean {Math.round(latestHist.mean)} bytes).
              </p>
            </>
          ) : (
            <EmptyState
              title="No packet data yet"
              hint="Analyze a capture to see its packet-length distribution here."
              action={
                <Link className="btn secondary" to="/analyze">
                  Go to Analyze
                </Link>
              }
            />
          )}
        </div>
      </div>

      <div className="card">
        <h2>Recent predictions</h2>
        {histLoading ? (
          <Skeleton lines={4} />
        ) : items.length === 0 ? (
          <EmptyState title="Nothing analyzed yet" hint="Your recent uploads will appear here with VPN badges and confidence bars." />
        ) : (
          <RecentTable items={items.slice(0, 8)} />
        )}
      </div>

      <div className="card">
        <h2>Quick actions</h2>
        <div className="grid-2">
          <div>
            <h3 style={{ marginTop: 0 }}>Upload PCAP</h3>
            <Dropzone onFile={quickUpload} compact />
            <p className="muted" style={{ fontSize: 13 }}>
              Drops continue to the full Analyze page for validation and results.
            </p>
          </div>
          <div>
            <h3 style={{ marginTop: 0 }}>Model status</h3>
            {modelError ? (
              <p className="muted">Model information unavailable — is the backend running?</p>
            ) : (
              <p>
                <Chip tone="nonvpn" icon="check">
                  vpn_classifier v{model?.model?.model_version ?? '…'}
                </Chip>
              </p>
            )}
            <p>
              <Link className="btn secondary" to="/about">
                About Project
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

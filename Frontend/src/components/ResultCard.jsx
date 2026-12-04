import { Link } from 'react-router-dom';
import { reportUrl } from '../services/api.js';
import { formatBytes, formatSeconds, formatDateTime, valueOrUnavailable } from '../utils/format.js';
import { Chip, ConfidenceBar } from './ui.jsx';
import { MiniHist } from './charts.jsx';
import { IconShield, IconCheck } from './icons.jsx';

export function ProbBars({ probabilities }) {
  if (!probabilities) return <p className="muted">Probabilities unavailable.</p>;
  // Ranked highest-first; numeric % text accompanies every bar (not color alone).
  const ranked = Object.entries(probabilities).sort((a, b) => Number(b[1]) - Number(a[1]));
  const tones = { vpn: 'dusty', nonvpn: 'sage' };
  return (
    <div>
      {ranked.map(([label, p], i) => (
        <div className="bar-row" key={label}>
          <span className="bar-label">
            #{i + 1} {label}
          </span>
          <div className="bar-track" role="img" aria-label={`${label} probability ${(Number(p) * 100).toFixed(1)} percent`}>
            <div className={`bar-fill ${tones[label] || 'plum'}`} style={{ width: `${Math.max(0, Math.min(1, Number(p))) * 100}%` }}>
              <title>{`${label}: ${(Number(p) * 100).toFixed(1)}%`}</title>
            </div>
          </div>
          <span className="bar-value">{(Number(p) * 100).toFixed(1)}%</span>
        </div>
      ))}
      <p className="muted" style={{ fontSize: 13 }}>
        Model-estimated probabilities, not guaranteed real-world correctness.
      </p>
    </div>
  );
}

export function Charts({ charts }) {
  if (!charts || charts.unavailable) {
    return (
      <div className="card">
        <h2>Traffic Charts</h2>
        <p className="muted">Chart data is unavailable for this capture.</p>
      </div>
    );
  }
  const protos = charts.protocol_distribution;
  return (
    <div className="card">
      <h2>Traffic Charts</h2>
      <p className="muted" style={{ fontSize: 13 }}>
        Descriptive packet statistics from the uploaded capture (first {charts.scanned_packets} packets scanned).
      </p>
      {charts.packet_length_hist ? (
        <div>
          <h3>Packet length distribution</h3>
          <MiniHist bins={charts.packet_length_hist.bins} counts={charts.packet_length_hist.counts} height={90} />
          <p className="muted" style={{ fontSize: 13 }}>
            Mean {Math.round(charts.packet_length_hist.mean)} bytes · min {charts.packet_length_hist.min} · max{' '}
            {charts.packet_length_hist.max}
          </p>
        </div>
      ) : (
        <p className="muted">Packet-length data unavailable for this capture.</p>
      )}
      {charts.iat_hist ? (
        <div>
          <h3>Packet timing distribution</h3>
          <MiniHist bins={charts.iat_hist.bins} counts={charts.iat_hist.counts} height={90} label="Packet timing mini chart" />
        </div>
      ) : (
        <p className="muted">Timing data unavailable for this capture.</p>
      )}
      <div>
        <h3>Protocol distribution</h3>
        {protos ? (
          Object.entries(protos).map(([k, v], i) => (
            <div className="bar-row" key={k}>
              <span className="bar-label">{k.toUpperCase()}</span>
              <div
                className="bar-track"
                role="img"
                aria-label={`${k} packets: ${v}`}
              >
                <div
                  className={`bar-fill ${['dusty', 'sage', 'terra'][i % 3]}`}
                  style={{ width: `${(v / Math.max(1, ...Object.values(protos))) * 100}%` }}
                >
                  <title>{`${k}: ${v} packets`}</title>
                </div>
              </div>
              <span className="bar-value">{v}</span>
            </div>
          ))
        ) : (
          <p className="muted">Protocol information could not be decoded for this capture.</p>
        )}
      </div>
    </div>
  );
}

export default function ResultCard({ analysis }) {
  const isVpn = analysis.predictedLabel === 'vpn';
  const conf = analysis.probabilities
    ? Math.max(...Object.values(analysis.probabilities).map(Number))
    : null;
  return (
    <div>
      <div className={`result-banner ${isVpn ? 'vpn' : 'nonvpn'}`}>
        {isVpn ? <IconShield /> : <IconCheck />}
        {isVpn ? 'Likely VPN Traffic' : 'Likely Non-VPN Traffic'}
      </div>
      <p className="muted" style={{ textAlign: 'center' }}>
        Predicted label:{' '}
        <Chip tone={isVpn ? 'vpn' : 'nonvpn'} icon={isVpn ? 'shield' : 'check'}>
          {analysis.predictedLabel}
        </Chip>{' '}
        · Confidence:{' '}
        <strong>{conf != null ? `${(conf * 100).toFixed(1)}%` : 'Unavailable'}</strong>
      </p>
      <p className="muted" style={{ textAlign: 'center', fontSize: 13 }}>
        The model analyzed the uploaded network capture and predicted whether its traffic resembles VPN or non-VPN
        traffic. This is a machine-learning prediction, not a guarantee. Accuracy may vary depending on capture
        quality and how closely the traffic resembles the training data.
      </p>

      <div className="card">
        <h2>Summary</h2>
        <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12 }}>
          {[
            ['Predicted class', valueOrUnavailable(analysis.predictedLabel)],
            ['Packets processed', valueOrUnavailable(analysis.packetCount)],
            ['Feature windows', valueOrUnavailable(analysis.featureSampleCount)],
            ['File size', formatBytes(analysis.fileSize)],
            ['Processing time', formatSeconds(analysis.processingTimeSeconds)],
            ['Model version', valueOrUnavailable(analysis.modelVersion)],
            ['Analyzed at', formatDateTime(analysis.createdAt)],
            ['File', valueOrUnavailable(analysis.filename)],
          ].map(([k, v]) => (
            <div className="stat" key={k}>
              <span className="stat-body">
                <span className="label">{k}</span>
                <span className="value" style={{ display: 'block', fontSize: 17, wordBreak: 'break-word' }}>
                  {v}
                </span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2>Class probabilities</h2>
        <ProbBars probabilities={analysis.probabilities} />
        {conf != null && <ConfidenceBar label="Top prediction" value={conf} />}
      </div>

      <Charts charts={analysis.charts} />

      <details className="technical">
        <summary>Technical Details</summary>
        <p className="muted">Task: {valueOrUnavailable(analysis.task)}</p>
        <p className="muted">
          Window votes: <code className="small">{JSON.stringify(analysis.windowVotes ?? 'Unavailable')}</code>
        </p>
        <p className="muted">Warnings: {(analysis.warnings || []).length ? analysis.warnings.join('; ') : 'None'}</p>
      </details>

      <div className="card" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <a className="btn" href={reportUrl(analysis.id, 'json')}>
          Download Report (JSON)
        </a>
        <a className="btn secondary" href={reportUrl(analysis.id, 'csv')}>
          Download Report (CSV)
        </a>
        <Link className="btn secondary" to="/analyze">
          Analyze Another File
        </Link>
        <Link className="btn secondary" to="/">
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}

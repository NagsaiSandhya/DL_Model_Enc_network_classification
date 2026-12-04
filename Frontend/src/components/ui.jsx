/* Small reusable presentation primitives. Colors come only from tokens. */
import { IconCheck, IconShield, IconFile, IconWarn } from './icons.jsx';
import { Sparkline } from './charts.jsx';

const STAT_ICONS = { sage: <IconShield />, dusty: <IconFile />, terra: <IconFile />, plum: <IconCheck /> };

export function StatCard({ icon = 'dusty', label, value, sub, spark }) {
  return (
    <div className="stat">
      <span className={`stat-icon ${icon}`} aria-hidden="true">
        {STAT_ICONS[icon] || <IconFile />}
      </span>
      <span className="stat-body">
        <span className="label">{label}</span>
        <span className="value" style={{ display: 'block' }}>
          {value}
        </span>
        {sub && (
          <span className="sub" style={{ display: 'block' }}>
            {sub}
          </span>
        )}
        {spark && <Sparkline points={spark} />}
      </span>
    </div>
  );
}

/* Status chip: icon + text label, never color alone. `tone` is vpn|nonvpn|neutral|terra. */
export function Chip({ tone = 'neutral', icon, children }) {
  return (
    <span className={`chip ${tone}`}>
      {icon === 'warn' ? <IconWarn /> : icon === 'shield' ? <IconShield /> : icon === 'file' ? <IconFile /> : <IconCheck />}
      {children}
    </span>
  );
}

/* Confidence bar with numeric % text (accessible without color). */
export function ConfidenceBar({ label, value }) {
  const v = Math.max(0, Math.min(1, Number(value) || 0));
  return (
    <div className="bar-row">
      <span className="bar-label">{label}</span>
      <div className="bar-track" role="img" aria-label={`${label} confidence ${(v * 100).toFixed(1)} percent`}>
        <div className="bar-fill dusty" style={{ width: `${v * 100}%` }} />
      </div>
      <span className="bar-value">{(v * 100).toFixed(1)}%</span>
    </div>
  );
}

export function Skeleton({ lines = 3 }) {
  return (
    <div aria-hidden="true" aria-label="Loading">
      {Array.from({ length: lines }).map((_, i) => (
        <div key={i} className="skeleton" style={{ margin: '8px 0', height: i === 0 ? 26 : 16, width: i === 0 ? '55%' : `${95 - i * 12}%` }} />
      ))}
    </div>
  );
}

export function EmptyState({ title, hint, action }) {
  return (
    <div style={{ textAlign: 'center', padding: '20px 8px' }}>
      <p style={{ fontWeight: 600, margin: '0 0 4px' }}>{title}</p>
      {hint && <p className="muted">{hint}</p>}
      {action}
    </div>
  );
}

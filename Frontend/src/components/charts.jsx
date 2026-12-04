/* Plain-SVG charts (chosen over a chart library: zero added dependencies,
   exact muted-palette control, tiny bundle). Every datum has a <title> for
   native tooltips plus role="img" + aria-label so meaning never relies on
   color alone. All fills reference the CSS token accents. */
const FILLS = ['var(--dusty)', 'var(--sage)', 'var(--terra)', 'var(--sand)', 'var(--plum)'];

export function Donut({ segments, size = 150, thickness = 26, label = 'Class distribution chart' }) {
  const total = segments.reduce((s, g) => s + g.value, 0) || 1;
  const r = (size - thickness) / 2;
  const c = size / 2;
  let angle = -90;
  const arcs = segments.map((g, i) => {
    const frac = g.value / total;
    const a0 = angle;
    const a1 = angle + frac * 360;
    angle = a1;
    const large = frac > 0.5 ? 1 : 0;
    const p = (a) => [c + r * Math.cos((a * Math.PI) / 180), c + r * Math.sin((a * Math.PI) / 180)];
    const [x0, y0] = p(a0);
    const [x1, y1] = p(a1);
    return { ...g, i, d: frac >= 1 ? null : `M ${x0} ${y0} A ${r} ${r} 0 ${large} 1 ${x1} ${y1}`, frac };
  });
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
        <title>{label}</title>
        <circle cx={c} cy={c} r={r} fill="none" stroke="var(--line-soft)" strokeWidth={thickness} />
        {arcs.map((a) =>
          a.d ? (
            <path key={a.i} d={a.d} fill="none" stroke={FILLS[a.i % FILLS.length]} strokeWidth={thickness}>
              <title>{`${a.name}: ${a.value} (${(a.frac * 100).toFixed(1)}%)`}</title>
            </path>
          ) : (
            <circle key={a.i} cx={c} cy={c} r={r} fill="none" stroke={FILLS[a.i % FILLS.length]} strokeWidth={thickness}>
              <title>{`${a.name}: ${a.value} (100%)`}</title>
            </circle>
          )
        )}
        <text x={c} y={c - 2} textAnchor="middle" fontSize="17" fontWeight="700" fill="var(--ink)">
          {total.toLocaleString()}
        </text>
        <text x={c} y={c + 15} textAnchor="middle" fontSize="11" fill="var(--muted)">
          total
        </text>
      </svg>
      <ul style={{ listStyle: 'none', margin: 0, padding: 0, fontSize: 14 }}>
        {arcs.map((a) => (
          <li key={a.i} style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '6px 0' }}>
            <span
              aria-hidden="true"
              style={{ width: 12, height: 12, borderRadius: 4, background: FILLS[a.i % FILLS.length], flexShrink: 0 }}
            />
            <span>
              {a.name} — <strong>{a.value.toLocaleString()}</strong> ({(a.frac * 100).toFixed(1)}%)
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HBars({ rows, label = 'Bar chart' }) {
  const max = Math.max(...rows.map((r) => r.value), 1);
  return (
    <div role="img" aria-label={label}>
      {rows.map((r, i) => (
        <div className="bar-row" key={r.name}>
          <span className="bar-label">{r.name}</span>
          <div className="bar-track">
            <div
              className={`bar-fill ${['dusty', 'sage', 'terra', 'sand', 'plum'][i % 5]}`}
              style={{ width: `${(r.value / max) * 100}%` }}
            >
              <title>{`${r.name}: ${r.value.toLocaleString()}`}</title>
            </div>
          </div>
          <span className="bar-value">{r.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export function Sparkline({ points, width = 120, height = 32, label = 'Trend sparkline' }) {
  if (!points || points.length < 2) return null;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = max - min || 1;
  const step = width / (points.length - 1);
  const d = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${(i * step).toFixed(1)} ${(height - 4 - ((p - min) / span) * (height - 8)).toFixed(1)}`).join(' ');
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} aria-hidden="false">
      <title>{`${label}: min ${min}, max ${max}`}</title>
      <path d={d} fill="none" stroke="var(--dusty-deep)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function MiniHist({ bins, counts, height = 72, label = 'Packet-length mini chart' }) {
  if (!bins || !counts) return null;
  const max = Math.max(...counts, 1);
  const n = bins.length;
  const gap = 3;
  const w = Math.max(0, (220 - gap * (n - 1)) / n);
  return (
    <svg viewBox="0 0 220 84" width="100%" style={{ maxWidth: 260 }} role="img" aria-label={label}>
      <title>{label}</title>
      {counts.map((c, i) => {
        const h = Math.max(2, (c / max) * height);
        return (
          <g key={i}>
            <rect x={(w + gap) * i} y={height - h} width={w} height={h} rx="2" fill="var(--dusty)">
              <title>{`${bins[i]}: ${c} packets`}</title>
            </rect>
            <text x={(w + gap) * i + w / 2} y={height + 10} textAnchor="middle" fontSize="7.5" fill="var(--muted)">
              {bins[i]}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

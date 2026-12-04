import { formatShortDate } from '../utils/format.js';

export function SymptomChart({ points = [] }) {
  if (!points.length) {
    return (
      <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>
        Log a few daily symptoms to visualize pain, energy, and sleep trends.
      </p>
    );
  }

  const width = 520;
  const height = 190;
  const padX = 34;
  const padY = 20;
  const plotW = width - padX * 2;
  const plotH = height - padY * 2;

  function toPath(getter, maxVal) {
    return points
      .map((pt, idx) => {
        const x =
          points.length === 1
            ? padX + plotW / 2
            : padX + (idx / (points.length - 1)) * plotW;
        const val = Math.min(maxVal, Math.max(0, getter(pt) || 0));
        const y = padY + plotH - (val / maxVal) * plotH;
        return `${idx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
      })
      .join(' ');
  }

  const painPath = toPath((p) => p.painLevel, 10);
  const energyPath = toPath((p) => (p.energyLevel || 0) * 2, 10);
  const sleepPath = toPath((p) => p.sleepHours, 10);

  return (
    <div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto' }}>
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padY + t * plotH;
          return (
            <line
              key={t}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#ede4dc"
              strokeDasharray="3 3"
            />
          );
        })}

        <path d={sleepPath} fill="none" stroke="#2f6b5b" strokeWidth="2.5" strokeLinecap="round" />
        <path d={energyPath} fill="none" stroke="#5a2d50" strokeWidth="2.5" strokeLinecap="round" />
        <path d={painPath} fill="none" stroke="#c85a44" strokeWidth="2.5" strokeLinecap="round" />

        {points.map((pt, idx) => {
          const x =
            points.length === 1
              ? padX + plotW / 2
              : padX + (idx / (points.length - 1)) * plotW;
          return (
            <text
              key={`${pt.date}-${idx}`}
              x={x}
              y={height - 4}
              textAnchor="middle"
              fontSize="10"
              fill="#6e606b"
            >
              {formatShortDate(pt.date)}
            </text>
          );
        })}
      </svg>

      <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 8, fontSize: '0.82rem' }}>
        <span style={{ color: '#c85a44', fontWeight: 600 }}>● Pain (0–10)</span>
        <span style={{ color: '#5a2d50', fontWeight: 600 }}>● Energy (scaled)</span>
        <span style={{ color: '#2f6b5b', fontWeight: 600 }}>● Sleep (hrs)</span>
      </div>
    </div>
  );
}


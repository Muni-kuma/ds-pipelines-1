import { useState } from 'react';
import { formatMoney, formatNumber } from '../utils/format';

export function RevenueSpendChart({ data, mode = 'area', currency = 'USD' }) {
  const [hoverIdx, setHoverIdx] = useState(null);

  const width = 680;
  const height = 250;
  const pad = { top: 18, right: 20, bottom: 34, left: 58 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxVal = Math.max(
    1,
    ...data.map((d) => Math.max(d.revenue, d.spend))
  );
  const niceMax = Math.ceil(maxVal / 10000) * 10000 || maxVal * 1.15;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => niceMax * t);

  const getX = (idx) => {
    if (data.length === 1) return pad.left + plotW / 2;
    return pad.left + (idx / (data.length - 1)) * plotW;
  };
  const getY = (val) => pad.top + plotH - (val / niceMax) * plotH;

  const revPoints = data.map((d, i) => `${getX(i)},${getY(d.revenue)}`).join(' ');
  const spendPoints = data.map((d, i) => `${getX(i)},${getY(d.spend)}`).join(' ');

  const revArea = `M ${getX(0)},${pad.top + plotH} L ${data
    .map((d, i) => `${getX(i)},${getY(d.revenue)}`)
    .join(' L ')} L ${getX(data.length - 1)},${pad.top + plotH} Z`;

  const spendArea = `M ${getX(0)},${pad.top + plotH} L ${data
    .map((d, i) => `${getX(i)},${getY(d.spend)}`)
    .join(' L ')} L ${getX(data.length - 1)},${pad.top + plotH} Z`;

  const bandW = plotW / Math.max(data.length, 1);
  const barW = Math.min(28, bandW * 0.28);

  const hovered = hoverIdx !== null ? data[hoverIdx] : null;
  const hoverPctX =
    hoverIdx !== null
      ? mode === 'bar'
        ? ((pad.left + bandW * hoverIdx + bandW / 2) / width) * 100
        : (getX(hoverIdx) / width) * 100
      : 0;

  return (
    <div className="chart-container" onMouseLeave={() => setHoverIdx(null)}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: 'auto', display: 'block', overflow: 'visible' }}
        role="img"
        aria-label="Revenue versus ad spend trend chart"
      >
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f766e" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#0f766e" stopOpacity="0.01" />
          </linearGradient>
          <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal guidelines */}
        {ticks.map((tick, idx) => {
          const y = getY(tick);
          return (
            <g key={idx}>
              <line
                x1={pad.left}
                x2={width - pad.right}
                y1={y}
                y2={y}
                stroke="#e5e4de"
                strokeDasharray={idx === 0 ? undefined : '3 3'}
                strokeWidth="1"
              />
              <text
                x={pad.left - 10}
                y={y + 4}
                textAnchor="end"
                fontSize="11"
                fill="#71717a"
              >
                {formatMoney(tick, currency, { compact: true })}
              </text>
            </g>
          );
        })}

        {mode === 'area' ? (
          <>
            <path d={revArea} fill="url(#revGrad)" />
            <path d={spendArea} fill="url(#spendGrad)" />
            <polyline
              fill="none"
              stroke="#0f766e"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={revPoints}
            />
            <polyline
              fill="none"
              stroke="#2563eb"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={spendPoints}
            />
            {data.map((d, i) => (
              <g key={d.label}>
                <circle
                  cx={getX(i)}
                  cy={getY(d.revenue)}
                  r={hoverIdx === i ? 5 : 3.2}
                  fill="#ffffff"
                  stroke="#0f766e"
                  strokeWidth="2.2"
                />
                <circle
                  cx={getX(i)}
                  cy={getY(d.spend)}
                  r={hoverIdx === i ? 4.5 : 2.8}
                  fill="#ffffff"
                  stroke="#2563eb"
                  strokeWidth="2"
                />
                <rect
                  x={i === 0 ? pad.left : getX(i) - plotW / (data.length * 2)}
                  y={pad.top}
                  width={plotW / Math.max(data.length - 1, 1)}
                  height={plotH + 20}
                  fill="transparent"
                  style={{ cursor: 'crosshair' }}
                  onMouseEnter={() => setHoverIdx(i)}
                />
                <text
                  x={getX(i)}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11.5"
                  fill={hoverIdx === i ? '#18181b' : '#71717a'}
                  fontWeight={hoverIdx === i ? '600' : '400'}
                >
                  {d.label}
                </text>
              </g>
            ))}
          </>
        ) : (
          data.map((d, i) => {
            const cx = pad.left + bandW * i + bandW / 2;
            const revH = (d.revenue / niceMax) * plotH;
            const spendH = (d.spend / niceMax) * plotH;
            return (
              <g key={d.label} onMouseEnter={() => setHoverIdx(i)} style={{ cursor: 'pointer' }}>
                {hoverIdx === i && (
                  <rect
                    x={pad.left + bandW * i + 4}
                    y={pad.top}
                    width={bandW - 8}
                    height={plotH}
                    rx="6"
                    fill="#f1f1ed"
                  />
                )}
                <rect
                  x={cx - barW - 2}
                  y={pad.top + plotH - revH}
                  width={barW}
                  height={revH}
                  rx="4"
                  fill="#0f766e"
                />
                <rect
                  x={cx + 2}
                  y={pad.top + plotH - spendH}
                  width={barW}
                  height={spendH}
                  rx="4"
                  fill="#2563eb"
                />
                <text
                  x={cx}
                  y={height - 10}
                  textAnchor="middle"
                  fontSize="11.5"
                  fill={hoverIdx === i ? '#18181b' : '#71717a'}
                  fontWeight={hoverIdx === i ? '600' : '400'}
                >
                  {d.label}
                </text>
              </g>
            );
          })
        )}
      </svg>

      {hovered && (
        <div
          className="chart-tooltip tabular"
          style={{
            left: `${Math.min(86, Math.max(14, hoverPctX))}%`,
            top: '28px',
          }}
        >
          <div style={{ fontWeight: 700, marginBottom: 3 }}>{hovered.label}</div>
          <div style={{ color: '#5eead4' }}>
            Revenue: {formatMoney(hovered.revenue, currency)}
          </div>
          <div style={{ color: '#93c5fd' }}>
            Ad Spend: {formatMoney(hovered.spend, currency)}
          </div>
          <div style={{ color: '#d4d4d8' }}>
            Leads: {formatNumber(hovered.leads)} · ROAS:{' '}
            {hovered.spend > 0 ? (hovered.revenue / hovered.spend).toFixed(1) : '0.0'}x
          </div>
        </div>
      )}

      <div className="chart-legend">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#0f766e' }} />
          Attributed Revenue
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#2563eb' }} />
          Ad Spend
        </span>
      </div>
    </div>
  );
}

export function DonutChart({ segments, centerLabel, centerValue }) {
  const total = segments.reduce((s, seg) => s + seg.value, 0) || 1;
  const radius = 68;
  const stroke = 22;
  const circumference = 2 * Math.PI * radius;

  const arcs = segments
    .filter((seg) => seg.value > 0)
    .reduce((acc, seg) => {
      const prevOffset = acc.length > 0 ? acc[acc.length - 1].nextOffset : 0;
      const frac = seg.value / total;
      const dash = frac * circumference;
      acc.push({
        ...seg,
        dash: Math.max(dash - 2, 1),
        offset: -prevOffset * circumference,
        nextOffset: prevOffset + frac,
      });
      return acc;
    }, []);

  return (
    <div className="donut-layout">
      <div className="donut-svg-wrap">
        <svg viewBox="0 0 184 184" width="184" height="184" role="img" aria-label={centerLabel}>
          <circle
            cx="92"
            cy="92"
            r={radius}
            fill="none"
            stroke="#f1f1ed"
            strokeWidth={stroke}
          />
          {arcs.map((seg) => (
            <circle
              key={seg.label}
              cx="92"
              cy="92"
              r={radius}
              fill="none"
              stroke={seg.color}
              strokeWidth={stroke}
              strokeDasharray={`${seg.dash} ${circumference}`}
              strokeDashoffset={seg.offset}
              transform="rotate(-90 92 92)"
            />
          ))}
        </svg>
        <div className="donut-center">
          <span className="donut-center-label">{centerLabel}</span>
          <span className="donut-center-value tabular">{centerValue}</span>
        </div>
      </div>

      <div className="donut-legend">
        {segments
          .filter((seg) => seg.value > 0)
          .map((seg) => (
            <div key={seg.label} className="donut-legend-row">
              <span className="donut-legend-left">
                <span className="legend-swatch" style={{ background: seg.color }} />
                {seg.label}
              </span>
              <span className="donut-legend-right tabular">
                <strong>{seg.formatted}</strong>
                <span>{((seg.value / total) * 100).toFixed(0)}%</span>
              </span>
            </div>
          ))}
      </div>
    </div>
  );
}

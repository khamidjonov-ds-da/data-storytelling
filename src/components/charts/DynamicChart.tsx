'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  Brush,
  ReferenceLine,
  Legend,
} from 'recharts';
import type { ChartConfig } from '@/types';

interface DynamicChartProps {
  config: ChartConfig;
}

/* ── Design-system colours used inside charts ─────────────────── */
const C = {
  accent:    '#7c6fff',
  accentFg:  '#9d8fff',
  muted:     '#55556a',
  border:    'rgba(255,255,255,0.08)',
  text:      '#9090a8',
  surface:   '#1a1a26',
  success:   '#3ecf8e',
  info:      '#5ba4f5',
};

const PALETTE = [
  '#7c6fff', '#5ba4f5', '#3ecf8e', '#f5a623', '#f06060',
  '#9d8fff', '#a78bfa', '#60a5fa', '#34d399', '#fbbf24',
];

/* ── Shared tooltip style ─────────────────────────────────────── */
const tooltipStyle = {
  backgroundColor: C.surface,
  border: `1px solid ${C.border}`,
  borderRadius: 8,
  color: '#f0f0f5',
  fontSize: 12,
  boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
};

/* ── Shared axis tick style ───────────────────────────────────── */
const tickStyle = { fontSize: 11, fill: C.text };

/* ── Empty state ─────────────────────────────────────────────── */
function Empty({ message = 'No data available' }: { message?: string }) {
  return (
    <div
      style={{
        width: '100%',
        height: 280,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        color: C.muted,
      }}
    >
      <svg width={32} height={32} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} opacity={0.5}>
        <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" />
      </svg>
      <span style={{ fontSize: 13 }}>{message}</span>
    </div>
  );
}

/* ── Main chart switcher ─────────────────────────────────────── */
export function DynamicChart({ config }: DynamicChartProps) {
  const { type, data, xKey, yKey, xLabel, yLabel, horizontal, columns } = config;

  if (!data || data.length === 0) return <Empty />;

  const common = { margin: { top: 16, right: 24, left: 8, bottom: 56 } };

  switch (type) {
    /* ── Histogram ─────────────────────────────────────────────── */
    case 'histogram':
      return (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data as Record<string, unknown>[]} {...common}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
            <XAxis
              dataKey={xKey}
              tick={tickStyle}
              tickFormatter={(v) => (typeof v === 'number' ? v.toFixed(1) : v)}
              label={xLabel ? { value: xLabel, position: 'bottom', offset: 40, fontSize: 11, fill: C.text } : undefined}
            />
            <YAxis
              tick={tickStyle}
              label={yLabel ? { value: yLabel, angle: -90, position: 'insideLeft', fontSize: 11, fill: C.text } : undefined}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v) => [v, 'Count']}
              labelFormatter={(l) => `Range: ${Number(l).toFixed(2)}`}
              cursor={{ fill: 'rgba(124,111,255,0.08)' }}
            />
            <Bar dataKey={yKey || 'count'} fill={C.accent} radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );

    /* ── Bar chart ─────────────────────────────────────────────── */
    case 'bar':
      if (horizontal) {
        return (
          <ResponsiveContainer width="100%" height={Math.max(300, (data.length as number) * 36)}>
            <BarChart
              data={data as Record<string, unknown>[]}
              layout="vertical"
              margin={{ top: 8, right: 24, left: 100, bottom: 8 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={C.border} horizontal={false} />
              <XAxis type="number" tick={tickStyle} />
              <YAxis
                type="category"
                dataKey={xKey}
                tick={tickStyle}
                width={90}
                tickFormatter={(v: string) => (v.length > 13 ? v.slice(0, 13) + '…' : v)}
              />
              <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(124,111,255,0.08)' }} />
              <Bar dataKey={yKey || 'value'} radius={[0, 4, 4, 0]}>
                {(data as Record<string, unknown>[]).map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      }
      return (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data as Record<string, unknown>[]} {...common}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
            <XAxis
              dataKey={xKey}
              tick={tickStyle}
              angle={-40}
              textAnchor="end"
              height={72}
              tickFormatter={(v: string) => (v.length > 11 ? v.slice(0, 11) + '…' : v)}
            />
            <YAxis tick={tickStyle} />
            <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(124,111,255,0.08)' }} />
            <Bar dataKey={yKey || 'value'} radius={[4, 4, 0, 0]}>
              {(data as Record<string, unknown>[]).map((_, i) => (
                <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      );

    /* ── Line chart ────────────────────────────────────────────── */
    case 'line':
      return (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data as Record<string, unknown>[]} {...common}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
            <XAxis
              dataKey={xKey}
              tick={tickStyle}
              angle={-40}
              textAnchor="end"
              height={72}
              tickFormatter={(v: string) => {
                if (v?.match?.(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }
                return v;
              }}
            />
            <YAxis tick={tickStyle} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(l: string) => {
                if (l?.match?.(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(l).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                }
                return l;
              }}
            />
            <Line
              type="monotone"
              dataKey={yKey || 'value'}
              stroke={C.accent}
              strokeWidth={2}
              dot={{ fill: C.accent, strokeWidth: 0, r: 3 }}
              activeDot={{ r: 6, fill: C.accentFg }}
            />
          </LineChart>
        </ResponsiveContainer>
      );

    /* ── Timeline with brushable range selector ─────────────────── */
    case 'timeline':
      return (
        <ResponsiveContainer width="100%" height={340}>
          <LineChart data={data as Record<string, unknown>[]} margin={{ top: 16, right: 24, left: 8, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} vertical={false} />
            <XAxis
              dataKey={xKey}
              tick={tickStyle}
              angle={-40}
              textAnchor="end"
              height={60}
              tickFormatter={(v: string) => {
                if (v?.match?.(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(v).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                }
                return v;
              }}
            />
            <YAxis tick={tickStyle} />
            <Tooltip
              contentStyle={tooltipStyle}
              labelFormatter={(l: string) => {
                if (l?.match?.(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(l).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
                }
                return l;
              }}
            />
            <Line
              type="monotone"
              dataKey={yKey || 'value'}
              stroke={C.accent}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 5, fill: C.accentFg }}
            />
            <Brush
              dataKey={xKey}
              height={24}
              stroke={C.border}
              fill={C.surface}
              travellerWidth={6}
              tickFormatter={(v: string) => {
                if (v?.match?.(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(v).toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
                }
                return '';
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      );

    /* ── Scatter plot ─────────────────────────────────────────── */
    case 'scatter':
      return (
        <ResponsiveContainer width="100%" height={300}>
          <ScatterChart {...common}>
            <CartesianGrid strokeDasharray="3 3" stroke={C.border} />
            <XAxis
              type="number"
              dataKey={xKey}
              tick={tickStyle}
              name={xLabel}
              label={xLabel ? { value: xLabel, position: 'bottom', offset: 40, fontSize: 11, fill: C.text } : undefined}
            />
            <YAxis
              type="number"
              dataKey={yKey}
              tick={tickStyle}
              name={yLabel}
              label={yLabel ? { value: yLabel, angle: -90, position: 'insideLeft', fontSize: 11, fill: C.text } : undefined}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3', stroke: C.border }}
              contentStyle={tooltipStyle}
            />
            <Scatter data={data as Record<string, unknown>[]} fill={C.accent} opacity={0.65} />
          </ScatterChart>
        </ResponsiveContainer>
      );

    /* ── Heatmap / correlation matrix ────────────────────────── */
    case 'heatmap':
      return <CorrelationHeatmap data={data as Record<string, unknown>[]} columns={columns || []} />;

    /* ── Box plot ─────────────────────────────────────────────── */
    case 'box':
      return <BoxPlot data={data as Record<string, unknown>[]} xKey={xKey || 'name'} />;

    default:
      return <Empty message={`Unsupported chart type: ${type}`} />;
  }
}

/* ══════════════════════════════════════════════════════════════
   BOX PLOT
   Expects data: Array<{ name, min, q1, median, q3, max, outliers? }>
   ══════════════════════════════════════════════════════════════ */
interface BoxEntry {
  name: string;
  min: number;
  q1: number;
  median: number;
  q3: number;
  max: number;
  outliers?: number[];
}

function BoxPlot({ data, xKey }: { data: Record<string, unknown>[]; xKey: string }) {
  if (!data || data.length === 0) return <Empty />;

  const entries = data as unknown as BoxEntry[];
  const allValues = entries.flatMap((d) => [d.min, d.max, ...(d.outliers ?? [])]);
  const globalMin = Math.min(...allValues);
  const globalMax = Math.max(...allValues);
  const range = globalMax - globalMin || 1;

  const HEIGHT = 300;
  const PADDING_TOP = 20;
  const PADDING_BOTTOM = 48;
  const CHART_H = HEIGHT - PADDING_TOP - PADDING_BOTTOM;
  const BOX_W = 40;

  const toY = (v: number) => PADDING_TOP + CHART_H - ((v - globalMin) / range) * CHART_H;

  return (
    <div style={{ overflowX: 'auto' }}>
      <svg
        width={Math.max(entries.length * 100, 300)}
        height={HEIGHT}
        style={{ fontFamily: 'inherit', display: 'block', margin: '0 auto' }}
      >
        {/* Y axis gridlines */}
        {[0, 0.25, 0.5, 0.75, 1].map((pct) => {
          const y = PADDING_TOP + CHART_H * (1 - pct);
          const val = globalMin + range * pct;
          return (
            <g key={pct}>
              <line x1={20} x2="100%" y1={y} y2={y} stroke={C.border} strokeDasharray="3 3" />
              <text x={18} y={y + 4} textAnchor="end" fontSize={10} fill={C.muted}>
                {val.toFixed(1)}
              </text>
            </g>
          );
        })}

        {/* Box plots */}
        {entries.map((entry, i) => {
          const cx = 60 + i * 100;
          const yMin    = toY(entry.min);
          const yQ1     = toY(entry.q1);
          const yMedian = toY(entry.median);
          const yQ3     = toY(entry.q3);
          const yMax    = toY(entry.max);

          return (
            <g key={entry.name}>
              {/* Whisker lines */}
              <line x1={cx} x2={cx} y1={yMin} y2={yQ1} stroke={C.accent} strokeWidth={1.5} />
              <line x1={cx} x2={cx} y1={yQ3} y2={yMax} stroke={C.accent} strokeWidth={1.5} />
              {/* Whisker caps */}
              <line x1={cx - 10} x2={cx + 10} y1={yMin} y2={yMin} stroke={C.accent} strokeWidth={1.5} />
              <line x1={cx - 10} x2={cx + 10} y1={yMax} y2={yMax} stroke={C.accent} strokeWidth={1.5} />
              {/* IQR box */}
              <rect
                x={cx - BOX_W / 2}
                y={yQ3}
                width={BOX_W}
                height={yQ1 - yQ3}
                fill="rgba(124,111,255,0.15)"
                stroke={C.accent}
                strokeWidth={1.5}
                rx={3}
              />
              {/* Median line */}
              <line
                x1={cx - BOX_W / 2}
                x2={cx + BOX_W / 2}
                y1={yMedian}
                y2={yMedian}
                stroke={C.accentFg}
                strokeWidth={2}
              />
              {/* Outlier dots */}
              {(entry.outliers ?? []).map((v, j) => (
                <circle key={j} cx={cx} cy={toY(v)} r={3} fill={C.info} opacity={0.8} />
              ))}
              {/* X label */}
              <text
                x={cx}
                y={HEIGHT - 10}
                textAnchor="middle"
                fontSize={11}
                fill={C.text}
              >
                {String(entry.name).length > 10 ? String(entry.name).slice(0, 10) + '…' : entry.name}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 8, fontSize: 11, color: C.muted }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ display: 'inline-block', width: 12, height: 12, background: 'rgba(124,111,255,0.15)', border: `1px solid ${C.accent}`, borderRadius: 2 }} />
          IQR (Q1–Q3)
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ display: 'inline-block', width: 12, height: 2, background: C.accentFg }} />
          Median
        </span>
        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <span style={{ display: 'inline-block', width: 8, height: 8, background: C.info, borderRadius: '50%' }} />
          Outliers
        </span>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════
   CORRELATION HEATMAP
   ══════════════════════════════════════════════════════════════ */
function CorrelationHeatmap({
  data,
  columns,
}: {
  data: Record<string, unknown>[];
  columns: string[];
}) {
  if (columns.length === 0 || data.length === 0) return <Empty message="No correlation data" />;

  const cellSize = Math.min(52, Math.floor(320 / columns.length));

  const getColor = (v: number): string => {
    if (v >= 0.9)  return '#7c6fff';
    if (v >= 0.7)  return '#9d8fff';
    if (v >= 0.5)  return '#a78bfa';
    if (v >= 0.3)  return '#c4b5fd';
    if (v >= 0)    return 'rgba(255,255,255,0.06)';
    if (v >= -0.3) return 'rgba(91,164,245,0.15)';
    if (v >= -0.5) return 'rgba(91,164,245,0.30)';
    if (v >= -0.7) return 'rgba(91,164,245,0.55)';
    return '#5ba4f5';
  };

  const getTextColor = (v: number) => (Math.abs(v) > 0.5 ? '#f0f0f5' : C.text);

  return (
    <div style={{ overflowX: 'auto' }}>
      <div style={{ display: 'inline-block', minWidth: '100%' }}>
        {/* Column headers */}
        <div style={{ display: 'flex', paddingLeft: 80 }}>
          {columns.map((col) => (
            <div
              key={col}
              style={{
                width: cellSize,
                fontSize: 10,
                color: C.text,
                textAlign: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                padding: '0 2px',
              }}
              title={col}
            >
              {col.length > 7 ? col.slice(0, 7) + '…' : col}
            </div>
          ))}
        </div>

        {/* Rows */}
        {data.map((row, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
            <div
              style={{
                width: 80,
                fontSize: 10,
                color: C.text,
                textAlign: 'right',
                paddingRight: 8,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
              title={row.name as string}
            >
              {(row.name as string).length > 10
                ? (row.name as string).slice(0, 10) + '…'
                : (row.name as string)}
            </div>
            {columns.map((col) => {
              const value = row[col] as number;
              return (
                <div
                  key={col}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    backgroundColor: getColor(value),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 10,
                    color: getTextColor(value),
                    fontWeight: 500,
                    cursor: 'default',
                    borderRadius: 2,
                    margin: 1,
                  }}
                  title={`${row.name} × ${col}: ${value?.toFixed(2)}`}
                >
                  {value?.toFixed(1)}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Colour scale legend */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginTop: 12, fontSize: 10, color: C.muted }}>
        <span>-1</span>
        <div style={{ display: 'flex', height: 10, borderRadius: 4, overflow: 'hidden' }}>
          {['#5ba4f5','rgba(91,164,245,0.55)','rgba(91,164,245,0.3)','rgba(91,164,245,0.15)',
            'rgba(255,255,255,0.06)','#c4b5fd','#a78bfa','#9d8fff','#7c6fff'].map((c) => (
            <div key={c} style={{ width: 20, height: 10, backgroundColor: c }} />
          ))}
        </div>
        <span>+1</span>
      </div>
    </div>
  );
}

// Suppress unused import warnings for Legend / ReferenceLine (used only by future chart types)
void Legend;
void ReferenceLine;

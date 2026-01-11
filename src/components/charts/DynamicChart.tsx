'use client';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import type { ChartConfig } from '@/types';

interface DynamicChartProps {
  config: ChartConfig;
}

const COLORS = [
  '#1f2937', '#374151', '#4b5563', '#6b7280', '#9ca3af',
  '#3b82f6', '#2563eb', '#1d4ed8', '#1e40af', '#1e3a8a',
];

export function DynamicChart({ config }: DynamicChartProps) {
  const { type, data, xKey, yKey, xLabel, yLabel, horizontal, columns } = config;

  if (!data || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-400">
        No data available
      </div>
    );
  }

  const commonProps = {
    margin: { top: 20, right: 30, left: 20, bottom: 60 },
  };

  switch (type) {
    case 'histogram':
      return (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data as Record<string, unknown>[]} {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey={xKey}
              tick={{ fontSize: 12 }}
              tickFormatter={(v) => typeof v === 'number' ? v.toFixed(1) : v}
              label={{ value: xLabel, position: 'bottom', offset: 40, fontSize: 12 }}
            />
            <YAxis
              tick={{ fontSize: 12 }}
              label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 12 }}
            />
            <Tooltip
              formatter={(value) => [value, 'Count']}
              labelFormatter={(label) => `Range: ${Number(label).toFixed(2)}`}
              contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
            />
            <Bar dataKey={yKey || 'count'} fill="#1f2937" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      );

    case 'bar':
      if (horizontal) {
        return (
          <ResponsiveContainer width="100%" height={Math.max(350, (data.length as number) * 35)}>
            <BarChart
              data={data as Record<string, unknown>[]}
              layout="vertical"
              {...commonProps}
              margin={{ ...commonProps.margin, left: 100 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis type="number" tick={{ fontSize: 12 }} />
              <YAxis
                type="category"
                dataKey={xKey}
                tick={{ fontSize: 11 }}
                width={90}
                tickFormatter={(v: string) => v.length > 12 ? v.slice(0, 12) + '...' : v}
              />
              <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }} />
              <Bar dataKey={yKey || 'value'} radius={[0, 4, 4, 0]}>
                {(data as Record<string, unknown>[]).map((_, index) => (
                  <Cell key={index} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        );
      }
      return (
        <ResponsiveContainer width="100%" height={350}>
          <BarChart data={data as Record<string, unknown>[]} {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey={xKey}
              tick={{ fontSize: 11 }}
              angle={-45}
              textAnchor="end"
              height={80}
              tickFormatter={(v: string) => v.length > 10 ? v.slice(0, 10) + '...' : v}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }} />
            <Bar dataKey={yKey || 'value'} radius={[4, 4, 0, 0]}>
              {(data as Record<string, unknown>[]).map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      );

    case 'line':
      return (
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={data as Record<string, unknown>[]} {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey={xKey}
              tick={{ fontSize: 10 }}
              angle={-45}
              textAnchor="end"
              height={80}
              tickFormatter={(v: string) => {
                if (v.match(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(v).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }
                return v;
              }}
            />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
              labelFormatter={(label: string) => {
                if (label.match(/^\d{4}-\d{2}-\d{2}$/)) {
                  return new Date(label).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  });
                }
                return label;
              }}
            />
            <Line
              type="monotone"
              dataKey={yKey || 'value'}
              stroke="#1f2937"
              strokeWidth={2}
              dot={{ fill: '#1f2937', strokeWidth: 0, r: 3 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      );

    case 'scatter':
      return (
        <ResponsiveContainer width="100%" height={350}>
          <ScatterChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              type="number"
              dataKey={xKey}
              tick={{ fontSize: 12 }}
              name={xLabel}
              label={{ value: xLabel, position: 'bottom', offset: 40, fontSize: 12 }}
            />
            <YAxis
              type="number"
              dataKey={yKey}
              tick={{ fontSize: 12 }}
              name={yLabel}
              label={{ value: yLabel, angle: -90, position: 'insideLeft', fontSize: 12 }}
            />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
            />
            <Scatter data={data as Record<string, unknown>[]} fill="#3b82f6" opacity={0.6} />
          </ScatterChart>
        </ResponsiveContainer>
      );

    case 'heatmap':
      return <CorrelationHeatmap data={data as Record<string, unknown>[]} columns={columns || []} />;

    default:
      return (
        <div className="w-full h-full flex items-center justify-center text-gray-400">
          Unsupported chart type: {type}
        </div>
      );
  }
}

function CorrelationHeatmap({
  data,
  columns,
}: {
  data: Record<string, unknown>[];
  columns: string[];
}) {
  if (columns.length === 0 || data.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center text-gray-400">
        No correlation data available
      </div>
    );
  }

  const cellSize = Math.min(50, 300 / columns.length);

  const getColor = (value: number) => {
    if (value === 1) return '#1f2937';
    if (value > 0.7) return '#374151';
    if (value > 0.5) return '#4b5563';
    if (value > 0.3) return '#6b7280';
    if (value > 0) return '#9ca3af';
    if (value > -0.3) return '#d1d5db';
    if (value > -0.5) return '#93c5fd';
    if (value > -0.7) return '#60a5fa';
    return '#3b82f6';
  };

  return (
    <div className="overflow-auto">
      <div className="inline-block min-w-full">
        <div className="flex">
          <div style={{ width: 80 }} />
          {columns.map((col) => (
            <div
              key={col}
              style={{ width: cellSize }}
              className="text-xs text-gray-600 text-center truncate px-1"
              title={col}
            >
              {col.length > 8 ? col.slice(0, 8) + '...' : col}
            </div>
          ))}
        </div>
        {data.map((row, i) => (
          <div key={i} className="flex items-center">
            <div
              style={{ width: 80 }}
              className="text-xs text-gray-600 text-right pr-2 truncate"
              title={row.name as string}
            >
              {(row.name as string).length > 10
                ? (row.name as string).slice(0, 10) + '...'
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
                  }}
                  className="flex items-center justify-center text-xs text-white font-medium cursor-default"
                  title={`${row.name} x ${col}: ${value?.toFixed(2)}`}
                >
                  {value?.toFixed(1)}
                </div>
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center justify-center mt-4 gap-2 text-xs text-gray-500">
        <span>-1</span>
        <div className="flex h-3">
          {['#3b82f6', '#93c5fd', '#d1d5db', '#9ca3af', '#6b7280', '#4b5563', '#374151', '#1f2937'].map(
            (color) => (
              <div key={color} style={{ backgroundColor: color, width: 20 }} />
            )
          )}
        </div>
        <span>+1</span>
      </div>
    </div>
  );
}

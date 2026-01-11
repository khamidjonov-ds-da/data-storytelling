import Fuse from 'fuse.js';
import type { ParsedPrompt, ChartIntent, AggregationType, ColumnMatch, ChartConfig, ChartType } from '@/types';

const INTENT_PATTERNS: Record<ChartIntent, RegExp[]> = {
  distribution: [/distribut/i, /histogram/i, /spread/i, /range of/i, /how.*distributed/i],
  comparison: [/compare/i, /versus/i, /vs\.?(\s|$)/i, /by\s+\w+/i, /across/i, /between/i, /per\s+/i],
  trend: [/trend/i, /over time/i, /change/i, /growth/i, /through/i, /timeline/i, /time series/i],
  relationship: [/relationship/i, /scatter/i, /between.*and/i, /affect/i, /impact/i, /vs\s/i],
  composition: [/breakdown/i, /composition/i, /proportion/i, /percentage/i, /share/i, /pie/i],
  correlation: [/correlat/i, /heatmap/i, /matrix/i],
};

const AGGREGATION_KEYWORDS: Record<AggregationType, string[]> = {
  sum: ['total', 'sum', 'combined', 'all'],
  average: ['average', 'avg', 'mean'],
  count: ['count', 'number of', 'how many'],
  min: ['minimum', 'min', 'lowest', 'smallest'],
  max: ['maximum', 'max', 'highest', 'largest'],
};

export class PromptParser {
  private columnFuse: Fuse<string>;
  private columns: string[];

  constructor(columns: string[]) {
    this.columns = columns;
    this.columnFuse = new Fuse(columns, {
      threshold: 0.4,
      includeScore: true,
      minMatchCharLength: 2,
    });
  }

  parse(prompt: string): ParsedPrompt {
    const normalizedPrompt = prompt.toLowerCase().trim();

    const intent = this.detectIntent(normalizedPrompt);
    const columns = this.extractColumns(normalizedPrompt);
    const aggregation = this.detectAggregation(normalizedPrompt);
    const confidence = this.calculateConfidence(intent, columns, normalizedPrompt);
    const needsClarification = confidence < 0.6 || columns.length === 0;

    return {
      intent,
      columns,
      aggregation,
      confidence,
      needsClarification,
      clarificationOptions: needsClarification ? this.generateClarifications(intent) : undefined,
    };
  }

  private detectIntent(prompt: string): ChartIntent {
    for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
      if (patterns.some((p) => p.test(prompt))) {
        return intent as ChartIntent;
      }
    }

    if (prompt.includes('show') || prompt.includes('display')) {
      return 'comparison';
    }

    return 'comparison';
  }

  private extractColumns(prompt: string): ColumnMatch[] {
    const matches: ColumnMatch[] = [];
    const words = prompt.split(/\s+/);
    const usedIndices = new Set<number>();

    for (let len = 3; len >= 1; len--) {
      for (let i = 0; i <= words.length - len; i++) {
        if (Array.from({ length: len }, (_, k) => i + k).some((idx) => usedIndices.has(idx))) {
          continue;
        }

        const phrase = words.slice(i, i + len).join(' ');
        const results = this.columnFuse.search(phrase);

        if (results.length > 0 && results[0].score! < 0.35) {
          matches.push({
            original: phrase,
            matched: results[0].item,
            score: 1 - results[0].score!,
          });
          for (let k = 0; k < len; k++) {
            usedIndices.add(i + k);
          }
        }
      }
    }

    return matches;
  }

  private detectAggregation(prompt: string): AggregationType | undefined {
    for (const [agg, keywords] of Object.entries(AGGREGATION_KEYWORDS)) {
      if (keywords.some((k) => prompt.includes(k))) {
        return agg as AggregationType;
      }
    }
    return undefined;
  }

  private calculateConfidence(intent: ChartIntent, columns: ColumnMatch[], prompt: string): number {
    let confidence = 0.4;

    if (columns.length > 0) {
      confidence += 0.3 * Math.min(columns.length / 2, 1);
      confidence += (columns.reduce((sum, c) => sum + c.score, 0) / columns.length) * 0.2;
    }

    for (const patterns of Object.values(INTENT_PATTERNS)) {
      if (patterns.some((p) => p.test(prompt))) {
        confidence += 0.1;
        break;
      }
    }

    return Math.min(confidence, 1);
  }

  private generateClarifications(intent: ChartIntent): { label: string; value: string }[] {
    const suggestions: { label: string; value: string }[] = [];

    for (const col of this.columns.slice(0, 5)) {
      switch (intent) {
        case 'distribution':
          suggestions.push({ label: `Histogram of ${col}`, value: `histogram of ${col}` });
          break;
        case 'comparison':
          suggestions.push({ label: `Show ${col}`, value: `bar chart of ${col}` });
          break;
        case 'trend':
          suggestions.push({ label: `${col} over time`, value: `${col} trend over time` });
          break;
        default:
          suggestions.push({ label: col, value: col });
      }
    }

    return suggestions.slice(0, 4);
  }

  buildChartConfig(parsed: ParsedPrompt, data: Record<string, unknown>[]): ChartConfig | null {
    if (parsed.columns.length === 0) return null;

    const chartType = this.intentToChartType(parsed.intent);
    const primaryColumn = parsed.columns[0].matched;
    const secondaryColumn = parsed.columns[1]?.matched;

    switch (chartType) {
      case 'histogram':
        return this.buildHistogramConfig(primaryColumn, data);
      case 'bar':
        return this.buildBarConfig(primaryColumn, secondaryColumn, data, parsed.aggregation);
      case 'line':
        return this.buildLineConfig(primaryColumn, secondaryColumn, data);
      case 'scatter':
        return this.buildScatterConfig(primaryColumn, secondaryColumn, data);
      case 'heatmap':
        return this.buildHeatmapConfig(parsed.columns.map((c) => c.matched), data);
      default:
        return this.buildBarConfig(primaryColumn, secondaryColumn, data, parsed.aggregation);
    }
  }

  private intentToChartType(intent: ChartIntent): ChartType {
    const mapping: Record<ChartIntent, ChartType> = {
      distribution: 'histogram',
      comparison: 'bar',
      trend: 'line',
      relationship: 'scatter',
      composition: 'bar',
      correlation: 'heatmap',
    };
    return mapping[intent];
  }

  private buildHistogramConfig(column: string, data: Record<string, unknown>[]): ChartConfig {
    const values = data
      .map((row) => parseFloat(String(row[column])))
      .filter((v) => !isNaN(v));

    const min = Math.min(...values);
    const max = Math.max(...values);
    const binCount = Math.min(15, Math.ceil(Math.sqrt(values.length)));
    const binWidth = (max - min) / binCount;

    const bins = Array.from({ length: binCount }, (_, i) => ({
      x0: min + i * binWidth,
      x1: min + (i + 1) * binWidth,
      count: 0,
    }));

    for (const v of values) {
      const idx = Math.min(Math.floor((v - min) / binWidth), binCount - 1);
      if (idx >= 0) bins[idx].count++;
    }

    return {
      type: 'histogram',
      title: `Distribution of ${column}`,
      data: bins,
      xKey: 'x0',
      yKey: 'count',
      xLabel: column,
      yLabel: 'Frequency',
    };
  }

  private buildBarConfig(
    primaryColumn: string,
    secondaryColumn: string | undefined,
    data: Record<string, unknown>[],
    aggregation?: AggregationType
  ): ChartConfig {
    const counts = new Map<string, number>();
    const sums = new Map<string, number>();

    for (const row of data) {
      const key = String(row[primaryColumn] ?? 'Unknown');
      counts.set(key, (counts.get(key) || 0) + 1);

      if (secondaryColumn) {
        const val = parseFloat(String(row[secondaryColumn]));
        if (!isNaN(val)) {
          sums.set(key, (sums.get(key) || 0) + val);
        }
      }
    }

    let chartData: { name: string; value: number }[];

    if (secondaryColumn && aggregation === 'average') {
      chartData = Array.from(counts.entries()).map(([name, count]) => ({
        name,
        value: Math.round(((sums.get(name) || 0) / count) * 100) / 100,
      }));
    } else if (secondaryColumn && (aggregation === 'sum' || sums.size > 0)) {
      chartData = Array.from(sums.entries()).map(([name, value]) => ({
        name,
        value: Math.round(value * 100) / 100,
      }));
    } else {
      chartData = Array.from(counts.entries()).map(([name, value]) => ({ name, value }));
    }

    chartData.sort((a, b) => b.value - a.value);

    return {
      type: 'bar',
      title: secondaryColumn ? `${secondaryColumn} by ${primaryColumn}` : `${primaryColumn} Distribution`,
      data: chartData.slice(0, 15),
      xKey: 'name',
      yKey: 'value',
      xLabel: primaryColumn,
      yLabel: secondaryColumn || 'Count',
    };
  }

  private buildLineConfig(
    dateColumn: string,
    valueColumn: string | undefined,
    data: Record<string, unknown>[]
  ): ChartConfig {
    const aggregated = new Map<string, { sum: number; count: number }>();

    for (const row of data) {
      const dateVal = String(row[dateColumn]);
      const date = new Date(dateVal);
      if (isNaN(date.getTime())) continue;

      const key = date.toISOString().split('T')[0];
      const existing = aggregated.get(key) || { sum: 0, count: 0 };

      if (valueColumn) {
        const val = parseFloat(String(row[valueColumn]));
        if (!isNaN(val)) {
          aggregated.set(key, { sum: existing.sum + val, count: existing.count + 1 });
        }
      } else {
        aggregated.set(key, { sum: existing.sum, count: existing.count + 1 });
      }
    }

    const chartData = Array.from(aggregated.entries())
      .map(([date, { sum, count }]) => ({
        date,
        value: valueColumn ? Math.round((sum / count) * 100) / 100 : count,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return {
      type: 'line',
      title: valueColumn ? `${valueColumn} Over Time` : `${dateColumn} Trend`,
      data: chartData,
      xKey: 'date',
      yKey: 'value',
      xLabel: 'Date',
      yLabel: valueColumn || 'Count',
    };
  }

  private buildScatterConfig(
    xColumn: string,
    yColumn: string | undefined,
    data: Record<string, unknown>[]
  ): ChartConfig {
    if (!yColumn) {
      return this.buildHistogramConfig(xColumn, data);
    }

    const points = data
      .map((row) => ({
        x: parseFloat(String(row[xColumn])),
        y: parseFloat(String(row[yColumn])),
      }))
      .filter((p) => !isNaN(p.x) && !isNaN(p.y))
      .slice(0, 500);

    return {
      type: 'scatter',
      title: `${xColumn} vs ${yColumn}`,
      data: points,
      xKey: 'x',
      yKey: 'y',
      xLabel: xColumn,
      yLabel: yColumn,
    };
  }

  private buildHeatmapConfig(columns: string[], _data: Record<string, unknown>[]): ChartConfig {
    return {
      type: 'heatmap',
      title: 'Correlation Matrix',
      data: [],
      columns,
    };
  }
}

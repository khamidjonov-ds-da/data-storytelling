import type { NumericStats, HistogramBin } from '@/types';

export function calculateMean(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function calculateMedian(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function calculateMode(values: number[]): number | null {
  if (values.length === 0) return null;

  const counts = new Map<number, number>();
  let maxCount = 0;
  let mode: number | null = null;

  for (const v of values) {
    const count = (counts.get(v) || 0) + 1;
    counts.set(v, count);
    if (count > maxCount) {
      maxCount = count;
      mode = v;
    }
  }

  return maxCount > 1 ? mode : null;
}

export function calculatePercentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const index = (p / 100) * (sorted.length - 1);
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sorted[lower];
  const weight = index - lower;
  return sorted[lower] * (1 - weight) + sorted[upper] * weight;
}

export function calculateStd(values: number[], mean: number): number {
  if (values.length === 0) return 0;
  const squaredDiffs = values.map((v) => Math.pow(v - mean, 2));
  return Math.sqrt(squaredDiffs.reduce((sum, v) => sum + v, 0) / values.length);
}

export function calculateSkewness(values: number[], mean: number, std: number): number {
  if (values.length === 0 || std === 0) return 0;
  const n = values.length;
  const cubedDiffs = values.map((v) => Math.pow((v - mean) / std, 3));
  return (n / ((n - 1) * (n - 2))) * cubedDiffs.reduce((sum, v) => sum + v, 0);
}

export function calculateNumericStats(values: number[]): NumericStats {
  if (values.length === 0) {
    return {
      count: 0,
      mean: 0,
      median: 0,
      mode: null,
      std: 0,
      variance: 0,
      min: 0,
      max: 0,
      range: 0,
      q1: 0,
      q3: 0,
      iqr: 0,
      skewness: 0,
    };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const mean = calculateMean(values);
  const std = calculateStd(values, mean);
  const q1 = calculatePercentile(sorted, 25);
  const q3 = calculatePercentile(sorted, 75);

  return {
    count: values.length,
    mean,
    median: calculateMedian(values),
    mode: calculateMode(values),
    std,
    variance: std * std,
    min: sorted[0],
    max: sorted[sorted.length - 1],
    range: sorted[sorted.length - 1] - sorted[0],
    q1,
    q3,
    iqr: q3 - q1,
    skewness: calculateSkewness(values, mean, std),
  };
}

export function calculateHistogramBins(values: number[], binCount?: number): HistogramBin[] {
  if (values.length === 0) return [];

  const sorted = [...values].sort((a, b) => a - b);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];

  if (min === max) {
    return [{ x0: min, x1: max + 1, count: values.length }];
  }

  let numBins = binCount;
  if (!numBins) {
    const q1 = calculatePercentile(sorted, 25);
    const q3 = calculatePercentile(sorted, 75);
    const iqr = q3 - q1;
    if (iqr > 0) {
      const binWidth = 2 * iqr * Math.pow(values.length, -1 / 3);
      numBins = Math.ceil((max - min) / binWidth);
    }
    numBins = Math.max(5, Math.min(numBins || 10, 30));
  }

  const binWidth = (max - min) / numBins;
  const bins: HistogramBin[] = [];

  for (let i = 0; i < numBins; i++) {
    bins.push({
      x0: min + i * binWidth,
      x1: min + (i + 1) * binWidth,
      count: 0,
    });
  }

  for (const value of values) {
    const binIndex = Math.min(Math.floor((value - min) / binWidth), numBins - 1);
    bins[binIndex].count++;
  }

  return bins;
}

export function detectOutliers(values: number[]): { outliers: number[]; count: number } {
  if (values.length === 0) return { outliers: [], count: 0 };

  const sorted = [...values].sort((a, b) => a - b);
  const q1 = calculatePercentile(sorted, 25);
  const q3 = calculatePercentile(sorted, 75);
  const iqr = q3 - q1;
  const lowerBound = q1 - 1.5 * iqr;
  const upperBound = q3 + 1.5 * iqr;

  const outliers = values.filter((v) => v < lowerBound || v > upperBound);
  return { outliers, count: outliers.length };
}

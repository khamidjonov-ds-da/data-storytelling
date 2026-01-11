import type { NormalizedDataset } from '@/types';
import { sampleData } from './sampler';

export function normalizeData(
  data: Record<string, unknown>[],
  columns: string[]
): NormalizedDataset {
  const originalRowCount = data.length;
  const { sampled, isSampled } = sampleData(data);

  const normalizedRows = sampled.map((row) => {
    const normalized: Record<string, unknown> = {};
    for (const col of columns) {
      normalized[col] = row[col] ?? null;
    }
    return normalized;
  });

  return {
    rows: normalizedRows,
    columns,
    originalRowCount,
    isSampled,
  };
}

export function getNumericValues(
  data: Record<string, unknown>[],
  column: string
): number[] {
  return data
    .map((row) => {
      const val = row[column];
      if (val == null || val === '') return NaN;
      const num = typeof val === 'number' ? val : parseFloat(String(val));
      return num;
    })
    .filter((v) => !isNaN(v));
}

export function getCategoricalValues(
  data: Record<string, unknown>[],
  column: string
): string[] {
  return data
    .map((row) => row[column])
    .filter((v) => v != null && v !== '')
    .map((v) => String(v));
}

export function getDateValues(
  data: Record<string, unknown>[],
  column: string
): Date[] {
  return data
    .map((row) => {
      const val = row[column];
      if (val == null || val === '') return null;
      const date = new Date(String(val));
      return isNaN(date.getTime()) ? null : date;
    })
    .filter((d): d is Date => d !== null);
}

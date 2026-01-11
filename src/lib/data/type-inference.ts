import type { InferredType, ColumnSchema } from '@/types';

const TYPE_PATTERNS = {
  numeric: /^-?\d+\.?\d*$/,
  integer: /^-?\d+$/,
  datetime: [
    /^\d{4}-\d{2}-\d{2}$/,
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/,
    /^\d{4}\/\d{2}\/\d{2}$/,
    /^\d{1,2}\/\d{1,2}\/\d{2,4}$/,
    /^\d{1,2}-\d{1,2}-\d{2,4}$/,
  ],
  boolean: /^(true|false|yes|no|0|1)$/i,
};

function isValidDate(value: string): boolean {
  if (TYPE_PATTERNS.datetime.some((p) => p.test(value))) {
    return true;
  }
  const parsed = Date.parse(value);
  if (!isNaN(parsed)) {
    const year = new Date(parsed).getFullYear();
    return year >= 1900 && year <= 2100;
  }
  return false;
}

export function inferColumnType(values: unknown[]): InferredType {
  const sampleSize = Math.min(values.length, 1000);
  const sample = values.slice(0, sampleSize).filter((v) => v != null && v !== '');

  if (sample.length === 0) return 'text';

  const typeCounts = { numeric: 0, datetime: 0, boolean: 0, text: 0 };

  for (const value of sample) {
    const strValue = String(value).trim();

    if (strValue === '') continue;

    if (TYPE_PATTERNS.boolean.test(strValue)) {
      typeCounts.boolean++;
    } else if (TYPE_PATTERNS.numeric.test(strValue)) {
      typeCounts.numeric++;
    } else if (isValidDate(strValue)) {
      typeCounts.datetime++;
    } else {
      typeCounts.text++;
    }
  }

  const threshold = sample.length * 0.8;

  if (typeCounts.boolean >= threshold) return 'boolean';
  if (typeCounts.datetime >= threshold) return 'datetime';
  if (typeCounts.numeric >= threshold) return 'numeric';

  const uniqueCount = new Set(sample.map((v) => String(v).toLowerCase().trim())).size;
  if (uniqueCount < 50 && uniqueCount < sample.length * 0.5) {
    return 'categorical';
  }

  return 'text';
}

export function analyzeColumn(
  name: string,
  data: Record<string, unknown>[]
): ColumnSchema {
  const values = data.map((row) => row[name]);
  const nullCount = values.filter((v) => v == null || v === '' || v === 'null' || v === 'NULL').length;
  const nonNullValues = values.filter((v) => v != null && v !== '' && v !== 'null' && v !== 'NULL');
  const uniqueValues = new Set(nonNullValues.map((v) => String(v)));

  return {
    name,
    inferredType: inferColumnType(values),
    nullCount,
    nullPercentage: (nullCount / values.length) * 100,
    uniqueCount: uniqueValues.size,
    uniquePercentage: (uniqueValues.size / values.length) * 100,
    sampleValues: nonNullValues.slice(0, 5),
  };
}

export function analyzeAllColumns(
  data: Record<string, unknown>[],
  columns: string[]
): ColumnSchema[] {
  return columns.map((col) => analyzeColumn(col, data));
}

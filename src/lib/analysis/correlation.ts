import type { CorrelationMatrix, CorrelationPair } from '@/types';
import { getNumericValues } from '@/lib/data/normalizer';

export function pearsonCorrelation(x: number[], y: number[]): number {
  if (x.length !== y.length || x.length === 0) return 0;

  const n = x.length;
  const meanX = x.reduce((s, v) => s + v, 0) / n;
  const meanY = y.reduce((s, v) => s + v, 0) / n;

  let numerator = 0;
  let denomX = 0;
  let denomY = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;
    numerator += dx * dy;
    denomX += dx * dx;
    denomY += dy * dy;
  }

  const denominator = Math.sqrt(denomX * denomY);
  return denominator === 0 ? 0 : numerator / denominator;
}

export function buildCorrelationMatrix(
  data: Record<string, unknown>[],
  numericColumns: string[]
): CorrelationMatrix {
  const n = numericColumns.length;

  if (n === 0) {
    return { matrix: [], columns: [], significantPairs: [] };
  }

  const matrix: number[][] = Array(n)
    .fill(null)
    .map(() => Array(n).fill(0));
  const significantPairs: CorrelationPair[] = [];

  const columnValues: Map<string, number[]> = new Map();
  for (const col of numericColumns) {
    columnValues.set(col, getNumericValues(data, col));
  }

  for (let i = 0; i < n; i++) {
    matrix[i][i] = 1;

    for (let j = i + 1; j < n; j++) {
      const xValues = columnValues.get(numericColumns[i])!;
      const yValues = columnValues.get(numericColumns[j])!;

      const minLength = Math.min(xValues.length, yValues.length);
      const x = xValues.slice(0, minLength);
      const y = yValues.slice(0, minLength);

      const corr = pearsonCorrelation(x, y);

      matrix[i][j] = corr;
      matrix[j][i] = corr;

      const absCorr = Math.abs(corr);
      if (absCorr > 0.3) {
        significantPairs.push({
          column1: numericColumns[i],
          column2: numericColumns[j],
          correlation: Math.round(corr * 100) / 100,
          strength: absCorr > 0.7 ? 'strong' : absCorr > 0.5 ? 'moderate' : 'weak',
        });
      }
    }
  }

  significantPairs.sort((a, b) => Math.abs(b.correlation) - Math.abs(a.correlation));

  return { matrix, columns: numericColumns, significantPairs };
}

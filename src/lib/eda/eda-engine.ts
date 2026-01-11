import type {
  EDAResults,
  DatasetOverview,
  NumericColumnAnalysis,
  CategoricalColumnAnalysis,
  TimeSeriesAnalysis,
  ColumnSchema,
  CategoryCount,
  Insight,
} from '@/types';
import { getNumericValues, getCategoricalValues, getDateValues } from '@/lib/data/normalizer';
import { calculateNumericStats, calculateHistogramBins, detectOutliers } from '@/lib/analysis/descriptive-stats';
import { buildCorrelationMatrix } from '@/lib/analysis/correlation';

export function runEDA(
  data: Record<string, unknown>[],
  columnSchemas: ColumnSchema[]
): EDAResults {
  const overview = buildOverview(data, columnSchemas);
  const numericAnalysis = analyzeNumericColumns(data, columnSchemas);
  const categoricalAnalysis = analyzeCategoricalColumns(data, columnSchemas);
  const temporalAnalysis = analyzeTimeSeriesIfExists(data, columnSchemas);

  const numericColumns = columnSchemas
    .filter((s) => s.inferredType === 'numeric')
    .map((s) => s.name);
  const correlations = buildCorrelationMatrix(data, numericColumns);

  const insights = generateInsights(
    overview,
    numericAnalysis,
    categoricalAnalysis,
    temporalAnalysis,
    correlations
  );

  return {
    overview,
    numericAnalysis,
    categoricalAnalysis,
    temporalAnalysis,
    correlations,
    insights,
  };
}

function buildOverview(
  data: Record<string, unknown>[],
  columnSchemas: ColumnSchema[]
): DatasetOverview {
  const totalMissingValues = columnSchemas.reduce((sum, col) => sum + col.nullCount, 0);
  const totalCells = data.length * columnSchemas.length;

  return {
    rowCount: data.length,
    columnCount: columnSchemas.length,
    numericColumnCount: columnSchemas.filter((s) => s.inferredType === 'numeric').length,
    categoricalColumnCount: columnSchemas.filter((s) => s.inferredType === 'categorical').length,
    datetimeColumnCount: columnSchemas.filter((s) => s.inferredType === 'datetime').length,
    totalMissingValues,
    missingPercentage: totalCells > 0 ? (totalMissingValues / totalCells) * 100 : 0,
    columnSummaries: columnSchemas,
  };
}

function analyzeNumericColumns(
  data: Record<string, unknown>[],
  columnSchemas: ColumnSchema[]
): NumericColumnAnalysis[] {
  const numericSchemas = columnSchemas.filter((s) => s.inferredType === 'numeric');

  return numericSchemas.slice(0, 10).map((schema) => {
    const values = getNumericValues(data, schema.name);
    const stats = calculateNumericStats(values);
    const histogram = calculateHistogramBins(values);
    const { count: outlierCount } = detectOutliers(values);

    return {
      column: schema.name,
      stats,
      histogram,
      outlierCount,
    };
  });
}

function analyzeCategoricalColumns(
  data: Record<string, unknown>[],
  columnSchemas: ColumnSchema[]
): CategoricalColumnAnalysis[] {
  const categoricalSchemas = columnSchemas.filter((s) => s.inferredType === 'categorical');

  return categoricalSchemas.slice(0, 10).map((schema) => {
    const values = getCategoricalValues(data, schema.name);
    const counts = new Map<string, number>();

    for (const v of values) {
      counts.set(v, (counts.get(v) || 0) + 1);
    }

    const valueCounts: CategoryCount[] = Array.from(counts.entries())
      .map(([value, count]) => ({
        value,
        count,
        percentage: (count / values.length) * 100,
      }))
      .sort((a, b) => b.count - a.count);

    const mode = valueCounts[0]?.value || '';
    const modePercentage = valueCounts[0]?.percentage || 0;

    return {
      column: schema.name,
      uniqueCount: counts.size,
      valueCounts: valueCounts.slice(0, 15),
      mode,
      modePercentage,
    };
  });
}

function analyzeTimeSeriesIfExists(
  data: Record<string, unknown>[],
  columnSchemas: ColumnSchema[]
): TimeSeriesAnalysis | null {
  const dateSchema = columnSchemas.find((s) => s.inferredType === 'datetime');
  if (!dateSchema) return null;

  const numericSchema = columnSchemas.find((s) => s.inferredType === 'numeric');
  if (!numericSchema) return null;

  const dates = getDateValues(data, dateSchema.name);
  if (dates.length === 0) return null;

  const dateValuePairs = data
    .map((row) => {
      const date = new Date(String(row[dateSchema.name]));
      const value = parseFloat(String(row[numericSchema.name]));
      return { date, value };
    })
    .filter((p) => !isNaN(p.date.getTime()) && !isNaN(p.value))
    .sort((a, b) => a.date.getTime() - b.date.getTime());

  if (dateValuePairs.length === 0) return null;

  const aggregated = new Map<string, { sum: number; count: number }>();

  for (const pair of dateValuePairs) {
    const key = pair.date.toISOString().split('T')[0];
    const existing = aggregated.get(key) || { sum: 0, count: 0 };
    aggregated.set(key, {
      sum: existing.sum + pair.value,
      count: existing.count + 1,
    });
  }

  const aggregatedData = Array.from(aggregated.entries())
    .map(([date, { sum, count }]) => ({
      date,
      value: Math.round((sum / count) * 100) / 100,
      count,
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const firstValue = aggregatedData[0]?.value || 0;
  const lastValue = aggregatedData[aggregatedData.length - 1]?.value || 0;
  const change = firstValue !== 0 ? ((lastValue - firstValue) / firstValue) * 100 : 0;

  let trend: 'upward' | 'downward' | 'stable' = 'stable';
  if (change > 10) trend = 'upward';
  else if (change < -10) trend = 'downward';

  return {
    dateColumn: dateSchema.name,
    valueColumn: numericSchema.name,
    aggregatedData,
    trend,
    trendPercentage: Math.round(change * 10) / 10,
    minDate: aggregatedData[0]?.date || '',
    maxDate: aggregatedData[aggregatedData.length - 1]?.date || '',
  };
}

function generateInsights(
  overview: DatasetOverview,
  numericAnalysis: NumericColumnAnalysis[],
  categoricalAnalysis: CategoricalColumnAnalysis[],
  temporalAnalysis: TimeSeriesAnalysis | null,
  correlations: { significantPairs: { column1: string; column2: string; correlation: number; strength: string }[] }
): Insight[] {
  const insights: Insight[] = [];

  for (const pair of correlations.significantPairs.slice(0, 3)) {
    if (pair.strength === 'strong') {
      insights.push({
        id: `corr-${pair.column1}-${pair.column2}`,
        type: 'correlation',
        priority: 8,
        title: `Strong correlation detected`,
        description: `A strong ${pair.correlation > 0 ? 'positive' : 'negative'} correlation (r=${pair.correlation}) exists between "${pair.column1}" and "${pair.column2}".`,
        relatedColumns: [pair.column1, pair.column2],
        visualizationType: 'scatter',
      });
    }
  }

  for (const col of overview.columnSummaries) {
    if (col.nullPercentage > 15) {
      insights.push({
        id: `missing-${col.name}`,
        type: 'missing_data',
        priority: col.nullPercentage > 30 ? 7 : 5,
        title: `Missing values in ${col.name}`,
        description: `The column "${col.name}" has ${col.nullPercentage.toFixed(1)}% missing values, which may impact analysis reliability.`,
        relatedColumns: [col.name],
        visualizationType: 'bar',
      });
    }
  }

  for (const numCol of numericAnalysis) {
    if (Math.abs(numCol.stats.skewness) > 1) {
      insights.push({
        id: `skew-${numCol.column}`,
        type: 'distribution',
        priority: 4,
        title: `Skewed distribution in ${numCol.column}`,
        description: `The distribution of "${numCol.column}" is ${numCol.stats.skewness > 0 ? 'right' : 'left'}-skewed (skewness: ${numCol.stats.skewness.toFixed(2)}).`,
        relatedColumns: [numCol.column],
        visualizationType: 'histogram',
      });
    }

    const outlierPct = (numCol.outlierCount / numCol.stats.count) * 100;
    if (outlierPct > 5) {
      insights.push({
        id: `outlier-${numCol.column}`,
        type: 'outlier',
        priority: 6,
        title: `Outliers detected in ${numCol.column}`,
        description: `${numCol.outlierCount} potential outliers (${outlierPct.toFixed(1)}%) were detected in "${numCol.column}".`,
        relatedColumns: [numCol.column],
        visualizationType: 'histogram',
      });
    }
  }

  for (const catCol of categoricalAnalysis) {
    if (catCol.modePercentage > 60) {
      insights.push({
        id: `dominant-${catCol.column}`,
        type: 'dominant_category',
        priority: 5,
        title: `Dominant category in ${catCol.column}`,
        description: `In "${catCol.column}", the value "${catCol.mode}" dominates with ${catCol.modePercentage.toFixed(1)}% of records.`,
        relatedColumns: [catCol.column],
        visualizationType: 'bar',
      });
    }
  }

  if (temporalAnalysis && Math.abs(temporalAnalysis.trendPercentage) > 20) {
    insights.push({
      id: `trend-${temporalAnalysis.valueColumn}`,
      type: 'trend',
      priority: 7,
      title: `${temporalAnalysis.trend === 'upward' ? 'Upward' : 'Downward'} trend detected`,
      description: `An ${temporalAnalysis.trend} trend is observed in "${temporalAnalysis.valueColumn}" with a ${Math.abs(temporalAnalysis.trendPercentage).toFixed(1)}% ${temporalAnalysis.trend === 'upward' ? 'increase' : 'decrease'} over the time period.`,
      relatedColumns: [temporalAnalysis.dateColumn, temporalAnalysis.valueColumn],
      visualizationType: 'line',
    });
  }

  return insights.sort((a, b) => b.priority - a.priority).slice(0, 8);
}

import type { EDAResults } from '@/types';
import type { ColumnSchema } from '@/types';
import type {
  CompactEDASummary,
  NarrativeRequestBody,
  InsightsRequestBody,
  QueryContextBody,
} from '@/types/ai';

/* ── Narrative serializer ─────────────────────────────────────── */
export function serializeEDAForNarrative(
  eda: EDAResults,
  fileName: string,
  sectionIds: string[],
  customInstruction?: string
): NarrativeRequestBody {
  const summary: CompactEDASummary = {
    fileName,
    rowCount: eda.overview.rowCount,
    columnCount: eda.overview.columnCount,

    numericColumns: eda.numericAnalysis.slice(0, 8).map((n) => ({
      name: n.column,
      mean: round(n.stats.mean),
      std: round(n.stats.std),
      min: round(n.stats.min),
      max: round(n.stats.max),
      skewness: round(n.stats.skewness),
      outlierCount: n.outlierCount,
    })),

    categoricalColumns: eda.categoricalAnalysis.slice(0, 6).map((c) => ({
      name: c.column,
      uniqueCount: c.uniqueCount,
      mode: c.mode,
      modePercentage: round(c.modePercentage),
    })),

    temporalAnalysis: eda.temporalAnalysis
      ? {
          valueColumn: eda.temporalAnalysis.valueColumn,
          trend: eda.temporalAnalysis.trend,
          trendPercentage: round(eda.temporalAnalysis.trendPercentage),
          minDate: eda.temporalAnalysis.minDate,
          maxDate: eda.temporalAnalysis.maxDate,
        }
      : null,

    significantCorrelations: eda.correlations.significantPairs.slice(0, 5).map((p) => ({
      column1: p.column1,
      column2: p.column2,
      correlation: round(p.correlation, 3),
      strength: p.strength,
    })),

    insights: eda.insights.slice(0, 6).map((i) => ({
      title: i.title,
      description: i.description,
      type: i.type,
      priority: i.priority,
    })),

    missingSummary: {
      totalMissingPercentage: round(eda.overview.missingPercentage),
      columnsWithMissing: eda.overview.columnSummaries
        .filter((c) => c.nullPercentage > 0)
        .map((c) => c.name),
    },
  };

  return { edaSummary: summary, sectionIds, customInstruction };
}

/* ── Insights serializer ─────────────────────────────────────── */
export function serializeEDAForInsights(
  eda: EDAResults,
  fileName: string
): InsightsRequestBody {
  // Outlier columns: numeric cols with any outliers
  const outlierColumns = eda.numericAnalysis
    .filter((n) => n.outlierCount > 0)
    .slice(0, 5)
    .map((n) => ({
      column: n.column,
      outlierCount: n.outlierCount,
      outlierPercentage: round((n.outlierCount / eda.overview.rowCount) * 100),
    }));

  // Highest variance column (by coefficient of variation = std/mean)
  const highestVarianceColumn = eda.numericAnalysis.reduce<{
    column: string; std: number; mean: number; cv: number;
  } | null>((best, n) => {
    const cv = n.stats.mean !== 0 ? Math.abs(n.stats.std / n.stats.mean) : 0;
    if (!best || cv > best.cv) {
      return { column: n.column, std: round(n.stats.std), mean: round(n.stats.mean), cv: round(cv) };
    }
    return best;
  }, null);

  // Missing patterns
  const missingPatterns = eda.overview.columnSummaries
    .filter((c) => c.nullPercentage > 0)
    .slice(0, 5)
    .map((c) => ({ column: c.name, missingPercentage: round(c.nullPercentage) }));

  return {
    fileName,
    rowCount: eda.overview.rowCount,
    topCorrelations: eda.correlations.significantPairs.slice(0, 5).map((p) => ({
      column1: p.column1,
      column2: p.column2,
      correlation: round(p.correlation, 3),
      strength: p.strength,
    })),
    outlierColumns,
    highestVarianceColumn,
    missingPatterns,
  };
}

/* ── Query context serializer ────────────────────────────────── */
export function serializeEDAForQuery(
  columnSchemas: ColumnSchema[],
  eda: EDAResults
): Omit<QueryContextBody, 'query'> {
  return {
    columnSchemas: columnSchemas.map((c) => ({
      name: c.name,
      inferredType: c.inferredType,
      uniqueCount: c.uniqueCount,
      nullPercentage: round(c.nullPercentage),
    })),
    edaContext: {
      rowCount: eda.overview.rowCount,
      numericColumns: eda.numericAnalysis.map((n) => n.column),
      categoricalColumns: eda.categoricalAnalysis.map((c) => c.column),
      dateColumns: eda.temporalAnalysis ? [eda.temporalAnalysis.dateColumn] : [],
      significantCorrelations: eda.correlations.significantPairs.slice(0, 5).map((p) => ({
        column1: p.column1,
        column2: p.column2,
        correlation: round(p.correlation, 3),
      })),
    },
  };
}

/* ── Helper ──────────────────────────────────────────────────── */
function round(n: number, decimals = 2): number {
  const factor = Math.pow(10, decimals);
  return Math.round(n * factor) / factor;
}

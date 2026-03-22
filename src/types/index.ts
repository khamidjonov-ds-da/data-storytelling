// Data Types
export type InferredType = 'numeric' | 'categorical' | 'datetime' | 'boolean' | 'text';

export interface ColumnSchema {
  name: string;
  inferredType: InferredType;
  nullCount: number;
  nullPercentage: number;
  uniqueCount: number;
  uniquePercentage: number;
  sampleValues: unknown[];
}

export interface NormalizedDataset {
  rows: Record<string, unknown>[];
  columns: string[];
  originalRowCount: number;
  isSampled: boolean;
}

// Analysis Types
export interface NumericStats {
  count: number;
  mean: number;
  median: number;
  mode: number | null;
  std: number;
  variance: number;
  min: number;
  max: number;
  range: number;
  q1: number;
  q3: number;
  iqr: number;
  skewness: number;
}

export interface HistogramBin {
  x0: number;
  x1: number;
  count: number;
}

export interface NumericColumnAnalysis {
  column: string;
  stats: NumericStats;
  histogram: HistogramBin[];
  outlierCount: number;
}

export interface CategoryCount {
  value: string;
  count: number;
  percentage: number;
}

export interface CategoricalColumnAnalysis {
  column: string;
  uniqueCount: number;
  valueCounts: CategoryCount[];
  mode: string;
  modePercentage: number;
}

export interface TimeSeriesDataPoint {
  date: string;
  value: number;
  count: number;
}

export interface TimeSeriesAnalysis {
  dateColumn: string;
  valueColumn: string;
  aggregatedData: TimeSeriesDataPoint[];
  trend: 'upward' | 'downward' | 'stable';
  trendPercentage: number;
  minDate: string;
  maxDate: string;
}

export interface CorrelationPair {
  column1: string;
  column2: string;
  correlation: number;
  strength: 'weak' | 'moderate' | 'strong';
}

export interface CorrelationMatrix {
  matrix: number[][];
  columns: string[];
  significantPairs: CorrelationPair[];
}

export interface DatasetOverview {
  rowCount: number;
  columnCount: number;
  numericColumnCount: number;
  categoricalColumnCount: number;
  datetimeColumnCount: number;
  totalMissingValues: number;
  missingPercentage: number;
  columnSummaries: ColumnSchema[];
}

export type InsightType =
  | 'outlier'
  | 'correlation'
  | 'distribution'
  | 'missing_data'
  | 'trend'
  | 'dominant_category'
  | 'imbalance';

export type ChartType = 'histogram' | 'bar' | 'line' | 'scatter' | 'heatmap' | 'pie' | 'box' | 'timeline';

export interface Insight {
  id: string;
  type: InsightType;
  priority: number;
  title: string;
  description: string;
  relatedColumns: string[];
  visualizationType: ChartType;
}

export interface EDAResults {
  overview: DatasetOverview;
  numericAnalysis: NumericColumnAnalysis[];
  categoricalAnalysis: CategoricalColumnAnalysis[];
  temporalAnalysis: TimeSeriesAnalysis | null;
  correlations: CorrelationMatrix;
  insights: Insight[];
}

// Story Types
export interface StorySection {
  id: string;
  type: 'overview' | 'numeric' | 'categorical' | 'timeseries' | 'correlation' | 'insights';
  title: string;
  paragraphs: string[];
  chartType: ChartType;
  chartConfig: ChartConfig;
}

export interface StoryNarrative {
  sections: StorySection[];
}

// Chart Types
export interface ChartConfig {
  type: ChartType;
  title: string;
  data: unknown[];
  xKey?: string;
  yKey?: string;
  xLabel?: string;
  yLabel?: string;
  columns?: string[];
  horizontal?: boolean;
}

// Prompt Types
export type ChartIntent =
  | 'distribution'
  | 'comparison'
  | 'trend'
  | 'relationship'
  | 'composition'
  | 'correlation';

export type AggregationType = 'sum' | 'average' | 'count' | 'min' | 'max';

export interface ColumnMatch {
  original: string;
  matched: string;
  score: number;
}

export interface ClarificationOption {
  label: string;
  value: string;
}

export interface ParsedPrompt {
  intent: ChartIntent;
  columns: ColumnMatch[];
  aggregation?: AggregationType;
  confidence: number;
  needsClarification: boolean;
  clarificationOptions?: ClarificationOption[];
}

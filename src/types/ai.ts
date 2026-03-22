import type { ChartConfig } from './index';

// ── Narrative ──────────────────────────────────────────────────
export interface AISectionNarrative {
  sectionId: string;
  paragraphs: string[];
}

export interface AIStoryNarrative {
  title: string;
  intro: string;
  sectionNarratives: AISectionNarrative[];
  conclusion: string;
}

// ── Insights / Key Findings ────────────────────────────────────
export type InsightBadge = 'success' | 'warning' | 'danger' | 'info';

export interface AIKeyFinding {
  id: string;
  stat: string;        // e.g. "r = 0.87"
  sentence: string;    // plain-English interpretation
  badge: InsightBadge;
  relatedColumns: string[];
}

export interface AIInsightSummary {
  headline: string;
  findings: AIKeyFinding[];
}

// ── Query ──────────────────────────────────────────────────────
export interface AIQueryAnswerResponse {
  type: 'answer';
  answer: string;
  relatedColumns?: string[];
}

export interface AIQueryChartResponse {
  type: 'chart';
  explanation: string;
  chartConfig: ChartConfig;
}

export type AIQueryResponse = AIQueryAnswerResponse | AIQueryChartResponse;

export interface QueryHistoryEntry {
  id: string;
  query: string;
  response: AIQueryResponse;
  timestamp: number;
}

// ── Zustand AI store state ─────────────────────────────────────
export interface AIState {
  // Narrative
  aiNarrative: AIStoryNarrative | null;
  isGeneratingNarrative: boolean;
  narrativeError: string | null;
  narrativeFallback: boolean;       // true when API key absent (hide regen button)

  // Insights
  aiInsights: AIInsightSummary | null;
  isGeneratingInsights: boolean;
  insightsError: string | null;

  // Query
  queryHistory: QueryHistoryEntry[];
  isQuerying: boolean;
  queryError: string | null;
  lastQueryResponse: AIQueryResponse | null;

  // Actions
  setAINarrative: (n: AIStoryNarrative | null) => void;
  setIsGeneratingNarrative: (v: boolean) => void;
  setNarrativeError: (e: string | null) => void;
  setNarrativeFallback: (v: boolean) => void;
  setAIInsights: (i: AIInsightSummary | null) => void;
  setIsGeneratingInsights: (v: boolean) => void;
  setInsightsError: (e: string | null) => void;
  addQueryHistoryEntry: (entry: QueryHistoryEntry) => void;
  setIsQuerying: (v: boolean) => void;
  setQueryError: (e: string | null) => void;
  setLastQueryResponse: (r: AIQueryResponse | null) => void;
  reset: () => void;
}

// ── Compact request bodies (built by eda-serializer.ts) ────────
export interface CompactNumericColumn {
  name: string;
  mean: number;
  std: number;
  min: number;
  max: number;
  skewness: number;
  outlierCount: number;
}

export interface CompactCategoricalColumn {
  name: string;
  uniqueCount: number;
  mode: string;
  modePercentage: number;
}

export interface CompactEDASummary {
  fileName: string;
  rowCount: number;
  columnCount: number;
  numericColumns: CompactNumericColumn[];
  categoricalColumns: CompactCategoricalColumn[];
  temporalAnalysis: {
    valueColumn: string;
    trend: string;
    trendPercentage: number;
    minDate: string;
    maxDate: string;
  } | null;
  significantCorrelations: {
    column1: string;
    column2: string;
    correlation: number;
    strength: string;
  }[];
  insights: {
    title: string;
    description: string;
    type: string;
    priority: number;
  }[];
  missingSummary: {
    totalMissingPercentage: number;
    columnsWithMissing: string[];
  };
}

export interface NarrativeRequestBody {
  edaSummary: CompactEDASummary;
  sectionIds: string[];
  customInstruction?: string;
}

export interface InsightsRequestBody {
  fileName: string;
  rowCount: number;
  topCorrelations: { column1: string; column2: string; correlation: number; strength: string }[];
  outlierColumns: { column: string; outlierCount: number; outlierPercentage: number }[];
  highestVarianceColumn: { column: string; std: number; mean: number; cv: number } | null;
  missingPatterns: { column: string; missingPercentage: number }[];
}

export interface QueryContextBody {
  query: string;
  columnSchemas: { name: string; inferredType: string; uniqueCount: number; nullPercentage: number }[];
  edaContext: {
    rowCount: number;
    numericColumns: string[];
    categoricalColumns: string[];
    dateColumns: string[];
    significantCorrelations: { column1: string; column2: string; correlation: number }[];
  };
}

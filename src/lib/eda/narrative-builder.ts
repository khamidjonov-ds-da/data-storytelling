import type { EDAResults, StoryNarrative, StorySection } from '@/types';

export function buildNarrative(eda: EDAResults): StoryNarrative {
  const sections: StorySection[] = [];

  sections.push(buildOverviewSection(eda));

  const numericSections = eda.numericAnalysis.slice(0, 3).map((analysis, idx) =>
    buildNumericSection(analysis, idx)
  );
  sections.push(...numericSections);

  const categoricalSections = eda.categoricalAnalysis.slice(0, 2).map((analysis, idx) =>
    buildCategoricalSection(analysis, idx)
  );
  sections.push(...categoricalSections);

  if (eda.temporalAnalysis) {
    sections.push(buildTimeSeriesSection(eda.temporalAnalysis));
  }

  if (eda.correlations.columns.length >= 2) {
    sections.push(buildCorrelationSection(eda));
  }

  if (eda.insights.length > 0) {
    sections.push(buildInsightsSection(eda.insights));
  }

  return { sections };
}

function buildOverviewSection(eda: EDAResults): StorySection {
  const { overview } = eda;
  const paragraphs: string[] = [];

  paragraphs.push(
    `Your dataset contains ${overview.rowCount.toLocaleString()} rows and ${overview.columnCount} columns. ` +
    `Of these, ${overview.numericColumnCount} are numeric, ${overview.categoricalColumnCount} are categorical, ` +
    `and ${overview.datetimeColumnCount} contain date/time values.`
  );

  if (overview.missingPercentage > 0) {
    paragraphs.push(
      `The dataset has ${overview.totalMissingValues.toLocaleString()} missing values in total, ` +
      `representing ${overview.missingPercentage.toFixed(1)}% of all data cells.`
    );
  } else {
    paragraphs.push('The dataset is complete with no missing values.');
  }

  const completenessData = overview.columnSummaries.map((col) => ({
    name: col.name.length > 12 ? col.name.substring(0, 12) + '...' : col.name,
    fullName: col.name,
    completeness: Math.round(100 - col.nullPercentage),
    type: col.inferredType,
  }));

  return {
    id: 'overview',
    type: 'overview',
    title: 'Dataset Overview',
    paragraphs,
    chartType: 'bar',
    chartConfig: {
      type: 'bar',
      title: 'Data Completeness by Column',
      data: completenessData,
      xKey: 'name',
      yKey: 'completeness',
      yLabel: 'Completeness (%)',
    },
  };
}

function buildNumericSection(
  analysis: EDAResults['numericAnalysis'][0],
  index: number
): StorySection {
  const { column, stats, outlierCount } = analysis;
  const paragraphs: string[] = [];

  paragraphs.push(
    `The column "${column}" ranges from ${formatNumber(stats.min)} to ${formatNumber(stats.max)}, ` +
    `with a median of ${formatNumber(stats.median)} and a mean of ${formatNumber(stats.mean)}.`
  );

  if (Math.abs(stats.skewness) > 0.5) {
    const skewDirection = stats.skewness > 0 ? 'right' : 'left';
    paragraphs.push(
      `The distribution is ${skewDirection}-skewed, indicating a concentration of ` +
      `${stats.skewness > 0 ? 'lower' : 'higher'} values with a tail extending toward ` +
      `${stats.skewness > 0 ? 'higher' : 'lower'} values.`
    );
  }

  if (outlierCount > 0) {
    const outlierPct = ((outlierCount / stats.count) * 100).toFixed(1);
    paragraphs.push(
      `${outlierCount} potential outliers (${outlierPct}% of data) were detected using the IQR method.`
    );
  }

  return {
    id: `numeric-${index}`,
    type: 'numeric',
    title: `Distribution of ${column}`,
    paragraphs,
    chartType: 'histogram',
    chartConfig: {
      type: 'histogram',
      title: `${column} Distribution`,
      data: analysis.histogram,
      xKey: 'x0',
      yKey: 'count',
      xLabel: column,
      yLabel: 'Frequency',
    },
  };
}

function buildCategoricalSection(
  analysis: EDAResults['categoricalAnalysis'][0],
  index: number
): StorySection {
  const { column, uniqueCount, valueCounts, mode, modePercentage } = analysis;
  const paragraphs: string[] = [];

  paragraphs.push(
    `The column "${column}" has ${uniqueCount} unique values. ` +
    `The most common value is "${mode}" which appears in ${modePercentage.toFixed(1)}% of records.`
  );

  if (valueCounts.length > 3) {
    const top3 = valueCounts.slice(0, 3).map((v) => v.value).join('", "');
    paragraphs.push(`The top three values are "${top3}".`);
  }

  return {
    id: `categorical-${index}`,
    type: 'categorical',
    title: `Breakdown of ${column}`,
    paragraphs,
    chartType: 'bar',
    chartConfig: {
      type: 'bar',
      title: `${column} Distribution`,
      data: valueCounts.slice(0, 10),
      xKey: 'value',
      yKey: 'count',
      xLabel: column,
      yLabel: 'Count',
      horizontal: true,
    },
  };
}

function buildTimeSeriesSection(analysis: EDAResults['temporalAnalysis']): StorySection {
  if (!analysis) {
    return {
      id: 'timeseries',
      type: 'timeseries',
      title: 'Time Series Analysis',
      paragraphs: ['No time series data available.'],
      chartType: 'line',
      chartConfig: { type: 'line', title: '', data: [] },
    };
  }

  const paragraphs: string[] = [];

  paragraphs.push(
    `The data spans from ${formatDate(analysis.minDate)} to ${formatDate(analysis.maxDate)}, ` +
    `showing "${analysis.valueColumn}" aggregated by date.`
  );

  const trendText = analysis.trend === 'stable'
    ? 'relatively stable'
    : `${analysis.trend} with a ${Math.abs(analysis.trendPercentage).toFixed(1)}% ${analysis.trend === 'upward' ? 'increase' : 'decrease'}`;

  paragraphs.push(`Overall, the trend appears ${trendText} over this period.`);

  return {
    id: 'timeseries',
    type: 'timeseries',
    title: 'Trends Over Time',
    paragraphs,
    chartType: 'line',
    chartConfig: {
      type: 'line',
      title: `${analysis.valueColumn} Over Time`,
      data: analysis.aggregatedData,
      xKey: 'date',
      yKey: 'value',
      xLabel: 'Date',
      yLabel: analysis.valueColumn,
    },
  };
}

function buildCorrelationSection(eda: EDAResults): StorySection {
  const { correlations } = eda;
  const paragraphs: string[] = [];

  paragraphs.push(
    `The correlation matrix examines relationships between ${correlations.columns.length} numeric columns.`
  );

  if (correlations.significantPairs.length > 0) {
    const strongPairs = correlations.significantPairs.filter((p) => p.strength === 'strong');
    if (strongPairs.length > 0) {
      const pair = strongPairs[0];
      paragraphs.push(
        `The strongest correlation (r=${pair.correlation}) is between "${pair.column1}" and "${pair.column2}". ` +
        `This ${pair.correlation > 0 ? 'positive' : 'negative'} relationship suggests that as one increases, ` +
        `the other tends to ${pair.correlation > 0 ? 'increase' : 'decrease'} as well.`
      );
    } else {
      paragraphs.push(
        'No strong correlations were found, but some moderate relationships exist between variables.'
      );
    }
  } else {
    paragraphs.push('No significant correlations were detected between the numeric variables.');
  }

  const heatmapData = correlations.columns.map((col, i) => {
    const row: Record<string, unknown> = { name: col };
    correlations.columns.forEach((col2, j) => {
      row[col2] = Math.round(correlations.matrix[i][j] * 100) / 100;
    });
    return row;
  });

  return {
    id: 'correlation',
    type: 'correlation',
    title: 'Correlation Analysis',
    paragraphs,
    chartType: 'heatmap',
    chartConfig: {
      type: 'heatmap',
      title: 'Correlation Matrix',
      data: heatmapData,
      columns: correlations.columns,
    },
  };
}

function buildInsightsSection(insights: EDAResults['insights']): StorySection {
  const paragraphs = insights.slice(0, 5).map((insight) => `• ${insight.description}`);

  return {
    id: 'insights',
    type: 'insights',
    title: 'Key Insights',
    paragraphs,
    chartType: 'bar',
    chartConfig: {
      type: 'bar',
      title: 'Insight Priority',
      data: insights.slice(0, 5).map((i) => ({
        name: i.title.substring(0, 20) + '...',
        priority: i.priority,
        type: i.type,
      })),
      xKey: 'name',
      yKey: 'priority',
    },
  };
}

function formatNumber(num: number): string {
  if (Math.abs(num) >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  }
  if (Math.abs(num) >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  if (Number.isInteger(num)) {
    return num.toString();
  }
  return num.toFixed(2);
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

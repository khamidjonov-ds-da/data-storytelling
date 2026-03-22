'use client';

import { useCallback } from 'react';
import { useAIStore } from '@/store/ai-store';
import { useAnalysisStore } from '@/store/analysis-store';
import { useDataStore } from '@/store/data-store';
import { useStoryStore } from '@/store/story-store';
import { serializeEDAForQuery } from '@/lib/ai/eda-serializer';
import { queryWithAI, AIError } from '@/lib/ai/claude-client';
import { PromptParser } from '@/lib/nlp/prompt-parser';
import type { AIQueryResponse } from '@/types/ai';

export function useAIQuery() {
  const {
    setIsQuerying,
    setQueryError,
    setLastQueryResponse,
    addQueryHistoryEntry,
  } = useAIStore();
  const { edaResults } = useAnalysisStore();
  const { columnSchemas, normalizedData } = useDataStore();
  const { setPromptChartConfig } = useStoryStore();

  const query = useCallback(
    async (queryText: string) => {
      if (!queryText.trim() || !edaResults) return;

      setIsQuerying(true);
      setQueryError(null);

      let response: AIQueryResponse | null = null;

      try {
        const context = serializeEDAForQuery(columnSchemas, edaResults);
        const body = { ...context, query: queryText };
        response = await queryWithAI(body);

        // If Claude returned a chart spec, populate data client-side via PromptParser
        if (response.type === 'chart' && normalizedData) {
          const parser = new PromptParser(columnSchemas.map((c) => c.name));
          const parsed = parser.parse(queryText);
          const fullConfig = parser.buildChartConfig(parsed, normalizedData.rows);

          if (fullConfig) {
            // Merge Claude's richer metadata (title, labels) with parser's data
            response = {
              ...response,
              chartConfig: {
                ...response.chartConfig,
                data: fullConfig.data,
                // Prefer Claude's title/labels if they exist
                title: response.chartConfig.title || fullConfig.title,
              },
            };
            setPromptChartConfig(response.chartConfig);
          }
        }

        setLastQueryResponse(response);
        addQueryHistoryEntry({
          id: crypto.randomUUID(),
          query: queryText,
          response,
          timestamp: Date.now(),
        });
      } catch (err) {
        // Fallback: use local PromptParser
        if (normalizedData && columnSchemas.length > 0) {
          try {
            const parser = new PromptParser(columnSchemas.map((c) => c.name));
            const parsed = parser.parse(queryText);
            const config = parser.buildChartConfig(parsed, normalizedData.rows);

            if (config) {
              const fallbackResponse: AIQueryResponse = {
                type: 'chart',
                explanation: 'Generated using local analysis (AI unavailable)',
                chartConfig: config,
              };
              setLastQueryResponse(fallbackResponse);
              setPromptChartConfig(config);
              addQueryHistoryEntry({
                id: crypto.randomUUID(),
                query: queryText,
                response: fallbackResponse,
                timestamp: Date.now(),
              });
            }
          } catch {
            // PromptParser also failed — surface error
          }
        }

        const isFallback = err instanceof AIError && err.fallback;
        setQueryError(isFallback ? 'AI unavailable — using local analysis' : 'Query failed. Please try again.');
      } finally {
        setIsQuerying(false);
      }
    },
    [edaResults, columnSchemas, normalizedData, setIsQuerying, setQueryError, setLastQueryResponse, addQueryHistoryEntry, setPromptChartConfig]
  );

  return { query };
}

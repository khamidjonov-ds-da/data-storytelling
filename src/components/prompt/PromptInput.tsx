'use client';

import { useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PromptParser } from '@/lib/nlp/prompt-parser';
import { useDataStore } from '@/store/data-store';
import { useStoryStore } from '@/store/story-store';
import { DynamicChart } from '@/components/charts/DynamicChart';
import type { ChartConfig, ClarificationOption } from '@/types';

export function PromptInput() {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [generatedChart, setGeneratedChart] = useState<ChartConfig | null>(null);
  const [clarifications, setClarifications] = useState<ClarificationOption[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { normalizedData, columnSchemas } = useDataStore();
  const { setPromptChartConfig } = useStoryStore();

  const parser = useMemo(() => {
    if (!columnSchemas.length) return null;
    return new PromptParser(columnSchemas.map((c) => c.name));
  }, [columnSchemas]);

  const suggestions = useMemo(() => {
    if (!columnSchemas.length) return [];

    const numericCols = columnSchemas.filter((c) => c.inferredType === 'numeric').slice(0, 2);
    const categoricalCols = columnSchemas.filter((c) => c.inferredType === 'categorical').slice(0, 2);
    const dateCols = columnSchemas.filter((c) => c.inferredType === 'datetime').slice(0, 1);

    const suggestions: string[] = [];

    if (numericCols[0]) {
      suggestions.push(`histogram of ${numericCols[0].name}`);
    }
    if (categoricalCols[0]) {
      suggestions.push(`breakdown by ${categoricalCols[0].name}`);
    }
    if (dateCols[0] && numericCols[0]) {
      suggestions.push(`${numericCols[0].name} over time`);
    }
    if (numericCols[0] && numericCols[1]) {
      suggestions.push(`${numericCols[0].name} vs ${numericCols[1].name}`);
    }

    return suggestions;
  }, [columnSchemas]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!parser || !normalizedData || !query.trim()) return;

      setError(null);
      setClarifications([]);

      const parsed = parser.parse(query);

      if (parsed.needsClarification && parsed.clarificationOptions) {
        setClarifications(parsed.clarificationOptions);
        return;
      }

      const chartConfig = parser.buildChartConfig(parsed, normalizedData.rows);

      if (chartConfig) {
        setGeneratedChart(chartConfig);
        setPromptChartConfig(chartConfig);
      } else {
        setError('Could not understand the query. Try something like "histogram of revenue" or "sales by region".');
      }
    },
    [parser, normalizedData, query, setPromptChartConfig]
  );

  const handleSuggestionClick = useCallback(
    (suggestion: string) => {
      setQuery(suggestion);
      if (!parser || !normalizedData) return;

      const parsed = parser.parse(suggestion);
      const chartConfig = parser.buildChartConfig(parsed, normalizedData.rows);

      if (chartConfig) {
        setGeneratedChart(chartConfig);
        setPromptChartConfig(chartConfig);
        setClarifications([]);
        setError(null);
      }
    },
    [parser, normalizedData, setPromptChartConfig]
  );

  const handleClarificationClick = useCallback(
    (option: ClarificationOption) => {
      setQuery(option.value);
      if (!parser || !normalizedData) return;

      const parsed = parser.parse(option.value);
      const chartConfig = parser.buildChartConfig(parsed, normalizedData.rows);

      if (chartConfig) {
        setGeneratedChart(chartConfig);
        setPromptChartConfig(chartConfig);
        setClarifications([]);
      }
    },
    [parser, normalizedData, setPromptChartConfig]
  );

  return (
    <>
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 bg-gray-900 text-white px-4 py-3 rounded-full shadow-lg flex items-center gap-2 hover:bg-gray-800 transition-colors"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
          />
        </svg>
        <span className="text-sm font-medium">Ask about your data</span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={() => setIsOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-semibold text-gray-900">Prompt to Visual</h2>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <form onSubmit={handleSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g., histogram of revenue, sales by region..."
                    className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-200 text-gray-800"
                  />
                  <button
                    type="submit"
                    className="px-6 py-3 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition-colors font-medium"
                  >
                    Generate
                  </button>
                </form>

                <div className="flex flex-wrap gap-2 mt-3">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => handleSuggestionClick(suggestion)}
                      className="px-3 py-1.5 text-xs bg-gray-100 text-gray-600 rounded-full hover:bg-gray-200 transition-colors"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              <div className="p-6 max-h-[60vh] overflow-auto">
                <AnimatePresence mode="wait">
                  {clarifications.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="mb-4"
                    >
                      <p className="text-sm text-gray-600 mb-2">Did you mean:</p>
                      <div className="flex flex-wrap gap-2">
                        {clarifications.map((option) => (
                          <button
                            key={option.value}
                            onClick={() => handleClarificationClick(option)}
                            className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors text-sm"
                          >
                            {option.label}
                          </button>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {error && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="p-4 bg-red-50 text-red-700 rounded-lg text-sm"
                    >
                      {error}
                    </motion.div>
                  )}

                  {generatedChart && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 20 }}
                    >
                      <DynamicChart config={generatedChart} />
                    </motion.div>
                  )}

                  {!generatedChart && !error && clarifications.length === 0 && (
                    <div className="text-center py-12 text-gray-400">
                      <svg
                        className="w-16 h-16 mx-auto mb-4 opacity-50"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1}
                          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                        />
                      </svg>
                      <p>Type a question to generate a visualization</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

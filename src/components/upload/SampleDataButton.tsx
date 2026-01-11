'use client';

import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { SAMPLE_DATA } from '@/constants/sample-data';
import { normalizeData } from '@/lib/data/normalizer';
import { analyzeAllColumns } from '@/lib/data/type-inference';
import { runEDA } from '@/lib/eda/eda-engine';
import { buildNarrative } from '@/lib/eda/narrative-builder';
import { useDataStore } from '@/store/data-store';
import { useAnalysisStore } from '@/store/analysis-store';
import { useStoryStore } from '@/store/story-store';
import { Button } from '@/components/ui/Button';

interface SampleDataButtonProps {
  onComplete: () => void;
}

export function SampleDataButton({ onComplete }: SampleDataButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const { setRawData, setNormalizedData, setColumnSchemas } = useDataStore();
  const { setEdaResults, setAnalyzing } = useAnalysisStore();
  const { setNarrative } = useStoryStore();

  const loadSampleData = useCallback(async () => {
    setIsLoading(true);

    await new Promise((r) => setTimeout(r, 100));

    const columns = Object.keys(SAMPLE_DATA[0]);
    setRawData(SAMPLE_DATA, 'ecommerce-sample.json', 0);

    const normalized = normalizeData(SAMPLE_DATA, columns);
    setNormalizedData(normalized);

    const schemas = analyzeAllColumns(normalized.rows, normalized.columns);
    setColumnSchemas(schemas);

    setAnalyzing(true);
    const edaResults = runEDA(normalized.rows, schemas);
    setEdaResults(edaResults);

    const narrative = buildNarrative(edaResults);
    setNarrative(narrative);

    setIsLoading(false);
    onComplete();
  }, [setRawData, setNormalizedData, setColumnSchemas, setEdaResults, setAnalyzing, setNarrative, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.3 }}
      className="text-center"
    >
      <p className="text-gray-500 text-sm mb-3">or try with sample data</p>
      <Button
        variant="secondary"
        onClick={loadSampleData}
        disabled={isLoading}
        className="gap-2"
      >
        {isLoading ? (
          <>
            <span className="w-4 h-4 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
            Loading...
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 7v10c0 2 1 3 3 3h10c2 0 3-1 3-3V7c0-2-1-3-3-3H7c-2 0-3 1-3 3z"
              />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6M12 9v6" />
            </svg>
            Load E-commerce Sample
          </>
        )}
      </Button>
    </motion.div>
  );
}

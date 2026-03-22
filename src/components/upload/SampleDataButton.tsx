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
import { useAIStore } from '@/store/ai-store';
import { useAIInsights } from '@/hooks/useAIInsights';
import { useAINarrative } from '@/hooks/useAINarrative';

interface SampleDataButtonProps {
  onComplete: () => void;
}

export function SampleDataButton({ onComplete }: SampleDataButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  const { setRawData, setNormalizedData, setColumnSchemas } = useDataStore();
  const { setEdaResults, setAnalyzing } = useAnalysisStore();
  const { setNarrative } = useStoryStore();
  const { reset: resetAI } = useAIStore();
  const { generate: generateInsights } = useAIInsights();
  const { generate: generateNarrative } = useAINarrative();

  const loadSampleData = useCallback(async () => {
    setIsLoading(true);
    resetAI();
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

    // Fire AI generation in the background
    generateInsights('ecommerce-sample.json');
    generateNarrative();
    setIsLoading(false);
    onComplete();
  }, [setRawData, setNormalizedData, setColumnSchemas, setEdaResults, setAnalyzing, setNarrative, resetAI, generateInsights, generateNarrative, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.2 }}
      style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-3)' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
        <div style={{ height: 1, width: 48, background: 'var(--border)' }} />
        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 500 }}>
          or
        </span>
        <div style={{ height: 1, width: 48, background: 'var(--border)' }} />
      </div>

      <button
        className="btn-ghost"
        onClick={loadSampleData}
        disabled={isLoading}
        style={{ opacity: isLoading ? 0.7 : 1 }}
      >
        {isLoading ? (
          <>
            <span
              style={{
                width: 14,
                height: 14,
                border: '2px solid var(--border-strong)',
                borderTopColor: 'var(--accent)',
                borderRadius: '50%',
                display: 'inline-block',
                animation: 'spin 0.8s linear infinite',
              }}
            />
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            Loading sample…
          </>
        ) : (
          <>
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
              <polyline points="10 9 9 9 8 9" />
            </svg>
            Explore e-commerce sample dataset
          </>
        )}
      </button>
    </motion.div>
  );
}
